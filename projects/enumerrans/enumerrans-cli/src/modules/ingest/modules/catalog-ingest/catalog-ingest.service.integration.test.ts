import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { TAGS } from "@codebase/enumerrans-core";
import {
  ENUMERRANS_DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
  EnumerransDatabaseModule,
} from "@codebase/enumerrans-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CatalogIngestService } from "./catalog-ingest.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe("catalog ingest against a database", () => {
  let database: DatabaseTestingModule;
  let service: CatalogIngestService;

  const ingest = async (): Promise<void> => {
    await database.dataSource.transaction(async (manager) => {
      await service.write(manager);
    });
  };

  const edges = async (): Promise<string[]> => {
    const rows = await database.dataSource.query<{ edge: string }[]>(
      `select source.slug || ' > ' || target.slug as edge
       from tag_edges e
       join tags source on source.id = e.source_node
       join tags target on target.id = e.target_node
       order by edge`,
    );

    return rows.map(({ edge }) => edge);
  };

  /** Every tag, and every row that joins one, by slug. */
  const tagRows = async (): Promise<string[]> => {
    const rows = await database.dataSource.query<{ row: string }[]>(
      `select 'tag ' || slug || ' ' || id as row from tags
       union all select 'edge ' || s.slug || ' > ' || t.slug from tag_edges e
         join tags s on s.id = e.source_node join tags t on t.id = e.target_node
       union all select 'oeis ' || t.slug || ' ' || j.oeis_sequence_id
         from tag_oeis_sequences j join tags t on t.id = j.tag_id
       union all select 'number ' || n.value || ' ' || t.slug
         from number_tags n join tags t on t.id = n.tag_id
       order by row`,
    );

    return rows.map(({ row }) => row);
  };

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      analytical: true,
      database: EnumerransDatabaseModule,
      entities: [...ENUMERRANS_DATABASE_ENTITIES],
      extensions: ["roaringbitmap"],
      migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
      project: "enumerrans",
    });
    const { instance } = await buildTestingModule(CatalogIngestService);
    service = instance;
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("writes every menu flag of each tag, and restores one changed by hand", async () => {
    await ingest();
    await database.dataSource.query(
      "update tags set is_disabled = not is_disabled, is_sortable = not is_sortable",
    );

    await ingest();

    const rows = await database.dataSource.query<{ slug: string }[]>(
      `select slug, is_disabled as "isDisabled", is_filterable as "isFilterable",
         is_groupable as "isGroupable", is_selectable as "isSelectable", is_sortable as "isSortable"
       from tags`,
    );
    const written = new Map(rows.map((row) => [row.slug, row]));

    expect(TAGS.map(({ slug }) => written.get(slug))).toStrictEqual(
      TAGS.map((tag) => ({
        isDisabled: tag.isDisabled,
        isFilterable: tag.isFilterable,
        isGroupable: tag.isGroupable,
        isSelectable: tag.isSelectable,
        isSortable: tag.isSortable,
        slug: tag.slug,
      })),
    );
  });

  it("removes the tags the catalog no longer names, with their joins", async () => {
    await ingest();
    await database.dataSource.query(
      "insert into number_tags (value, tag_id) select 6, id from tags where slug = 'perfect'",
    );
    const current = await tagRows();
    // As an older catalog had it: two branches it has since retired.
    await database.dataSource.query(
      `insert into tags (slug, name, note) values
         ('perfection-family', 'Perfection family', 'Retired.'),
         ('abundancy-records', 'Abundancy records', 'Retired.')`,
    );
    await database.dataSource.query(
      `insert into tag_edges (source_node, target_node)
       select parent.id, child.id
       from (values ('perfection-family', 'perfect'), ('abundancy-records', 'superabundant'),
         ('aliquot', 'abundancy-records')) as edge(parent, child)
       join tags parent on parent.slug = edge.parent
       join tags child on child.slug = edge.child`,
    );
    await database.dataSource.query(
      `insert into tag_oeis_sequences (tag_id, oeis_sequence_id)
       select id, 'A000396' from tags where slug in ('perfection-family', 'abundancy-records')`,
    );
    await database.dataSource.query(
      `insert into number_tags (value, tag_id)
       select 12, id from tags where slug in ('perfection-family', 'abundancy-records')`,
    );

    await ingest();

    await expect(tagRows()).resolves.toStrictEqual(current);
  });

  it("replaces an edge the catalog has since reversed", async () => {
    await ingest();
    const catalogEdges = await edges();
    // As an earlier catalog had it: the first edge, pointing the other way.
    await database.dataSource.query(
      `with old as (delete from tag_edges where (source_node, target_node) in (select source_node, target_node from tag_edges limit 1) returning *)
       insert into tag_edges (source_node, target_node) select target_node, source_node from old`,
    );

    await expect(edges()).resolves.not.toStrictEqual(catalogEdges);

    await ingest();

    await expect(edges()).resolves.toStrictEqual(catalogEdges);
  });
});
