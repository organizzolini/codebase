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
      `select source.slug || ' < ' || target.slug as edge
       from group_edges e
       join groups source on source.id = e.source_node
       join groups target on target.id = e.target_node
       order by edge`,
    );

    return rows.map(({ edge }) => edge);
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

  it("replaces an edge the catalog has since reversed", async () => {
    await ingest();
    const catalogEdges = await edges();
    // As an earlier catalog had it: the first edge, pointing the other way.
    await database.dataSource.query(
      `with old as (delete from group_edges where (source_node, target_node) in (select source_node, target_node from group_edges limit 1) returning *)
       insert into group_edges (source_node, target_node) select target_node, source_node from old`,
    );

    await expect(edges()).resolves.not.toStrictEqual(catalogEdges);

    await ingest();

    await expect(edges()).resolves.toStrictEqual(catalogEdges);
  });
});
