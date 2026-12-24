import _ from "lodash";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { queryInputSchema } from "@codebase/interface";
import {
  CodeModule,
  CodeService,
  MatrixModule,
} from "@codebase/meanderaw-core";
import {
  MEANDERAW_DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
  MeanderawDatabaseModule,
  PATTERN_DEFINITIONS,
  View,
} from "@codebase/meanderaw-db";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { WIDE_COMB, WIDE_PURE_TREE } from "../../../../../testing/meanders";
import { environmentSchema } from "../../../../meanderaw-cli.constants";
import { CharacteristicsModule } from "../../../characteristics/characteristics.module";
import { CharacteristicsService } from "../../../characteristics/characteristics.service";
import { HistoricalCorpusService } from "../../../corpus/modules/historical-corpus/historical-corpus.service";
import { EnumerationModule } from "../../../enumeration/enumeration.module";
import { EnumerationService } from "../../../enumeration/enumeration.service";
import { TagsModule } from "../../../tags/tags.module";
import { TagsService } from "../../../tags/tags.service";

import { PatternsCommand } from "./patterns.command";
import { PatternsModule } from "./patterns.module";
import { PatternsService } from "./patterns.service";

import type { Characteristics } from "../../../characteristics/characteristics.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

/** Measuring and storing every meander takes minutes. */
const CORPUS_TIMEOUT_MILLISECONDS = 900_000;

/** The edge budget whose every meander is checked. */
const EDGE_BUDGET = 16;

/** Rows per bulk insert. */
const CHUNK_SIZE = 5000;

/** The evaluator key behind a pattern's slug: `pure-tree` is `isPureTree`. */
function evaluatorKey(slug: string): keyof Characteristics {
  return `is${_.upperFirst(_.camelCase(slug))}` as keyof Characteristics;
}

/** Stores every meander at sixteen edges, the historical ones and two wider, then links the named patterns from their tags. */
describe(PatternsService, () => {
  let database: DatabaseTestingModule;
  let service: PatternsService;
  /** Each meander's characteristics, its number being its place plus one. */
  let measured: Characteristics[];

  const write = async (): Promise<void> => {
    await database.dataSource.transaction(async (manager) => {
      await service.refreshTagsAndPatterns(manager);
    });
  };

  const query = async <Row>(
    sql: string,
    parameters?: unknown[],
  ): Promise<Row[]> => database.dataSource.query<Row[]>(sql, parameters);

  /** The pattern slugs linked to each meander, by number. */
  const linked = async (): Promise<Map<number, string[]>> => {
    const rows = await query<{ number: string; slug: string }>(
      `SELECT link.meander_number AS number, tag.slug
       FROM meanderaw.meander_tags AS link
       INNER JOIN meanderaw.tags AS tag ON tag.id = link.tag_id
       WHERE tag.slug = ANY($1) ORDER BY 1, 2`,
      [PATTERN_DEFINITIONS.map(({ slug }) => slug)],
    );

    return new Map(
      Object.entries(_.groupBy(rows, "number")).map(([number, links]) => [
        Number(number),
        links.map(({ slug }) => slug),
      ]),
    );
  };

  /** Every row the step writes, with the transaction that last wrote it. */
  const snapshot = async (): Promise<unknown> => ({
    links: await query(
      `SELECT count(*), sum(hashtext(meander_number || ':' || tag_id || ':' || xmin::text)::bigint)
       FROM meanderaw.meander_tags`,
    ),
    tags: await query("SELECT xmin::text, * FROM meanderaw.tags ORDER BY id"),
    trees: await query("SELECT * FROM meanderaw.tag_trees ORDER BY 1, 2"),
    views: await query(
      "SELECT xmin::text, * FROM meanderaw.views ORDER BY slug",
    ),
  });

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      analytical: true,
      database: MeanderawDatabaseModule,
      entities: [...MEANDERAW_DATABASE_ENTITIES],
      imports: [
        CharacteristicsModule,
        CodeModule,
        EnumerationModule,
        LoggerModule,
        MatrixModule,
        PatternsModule,
        TagsModule,
      ],
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      project: "meanderaw",
      providers: [HistoricalCorpusService],
      validate: (config) =>
        environmentSchema.parse({ ...config, DRAW_EDGE_BUDGET: EDGE_BUDGET }),
    });
    service = database.module.get(PatternsService, { strict: false });

    const characteristics = database.module.get(CharacteristicsService, {
      strict: false,
    });
    const codes = database.module.get(CodeService, { strict: false });
    const enumeration = database.module.get(EnumerationService, {
      strict: false,
    });
    const tags = database.module.get(TagsService, { strict: false });
    const meanders = [
      ...enumeration.shapes().flatMap((shape) => enumeration.enumerate(shape)),
      ...database.module.get(HistoricalCorpusService).entries(),
      WIDE_COMB,
      WIDE_PURE_TREE,
    ].map(({ code, columns, rows }, index) => {
      const parsed = codes.parse(code, rows, columns);
      const values = characteristics.compute(parsed);
      const slugs = tags.toSlugs({
        characteristics: characteristics.stored(
          values,
          characteristics.isReducible(parsed),
        ),
        columns: parsed.columns,
        rows: parsed.rows,
      });

      return { number: index + 1, parsed, slugs, values };
    });
    measured = meanders.map(({ values }) => values);

    await database.dataSource.transaction(async (manager) => {
      const ids = await tags.sync(manager);
      await tags.addValues(
        manager,
        ids,
        meanders.flatMap(({ slugs }) => slugs),
      );
      for (const chunk of _.chunk(meanders, CHUNK_SIZE)) {
        await manager.query(
          `INSERT INTO meanderaw.meanders (number, code, columns, rows, lattice, is_hardcoded)
           SELECT number, number::text, columns, rows, lattice, FALSE
           FROM unnest($1::bigint[], $2::bigint[], $3::bigint[], $4::text[])
             AS meander (number, columns, rows, lattice)`,
          [
            chunk.map(({ number }) => number),
            chunk.map(({ parsed }) => parsed.columns),
            chunk.map(({ parsed }) => parsed.rows),
            chunk.map(({ parsed }) => parsed.digits),
          ],
        );
        const links = chunk.flatMap(({ number, slugs }) =>
          slugs.map((slug) => ({ id: ids.get(slug), number })),
        );
        await manager.query(
          `INSERT INTO meanderaw.meander_tags (meander_number, tag_id)
           SELECT * FROM unnest($1::bigint[], $2::bigint[])`,
          [links.map(({ number }) => number), links.map(({ id }) => id)],
        );
      }
    });
    await write();
  }, CORPUS_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("links each meander to exactly the patterns its evaluators hold", async () => {
    expect.hasAssertions();

    const links = await linked();
    const slugs = PATTERN_DEFINITIONS.map(({ slug }) => slug).toSorted();
    const disagreements = measured.flatMap((values, index) => {
      const expected = slugs.filter((slug) => values[evaluatorKey(slug)]);
      const actual = links.get(index + 1) ?? [];

      return _.isEqual(actual, expected)
        ? []
        : [{ actual, expected, number: index + 1 }];
    });

    expect(measured.length).toBeGreaterThan(30_000);
    expect(disagreements).toStrictEqual([]);
    expect(
      slugs.filter((slug) => ![...links.values()].flat().includes(slug)),
    ).toStrictEqual([]);
  });

  it("tells a comb from a pure tree wider than any drawn meander", async () => {
    expect.hasAssertions();

    const links = await linked();
    const [comb, tree] = measured.slice(-2);

    expect(comb?.totalTurnCount).toBe(2);
    expect(tree?.totalTurnCount).toBeGreaterThan(80);
    expect(links.get(measured.length - 1)).toStrictEqual(["comb"]);
    expect(links.get(measured.length)).toStrictEqual(["pure-tree"]);
  });

  it("changes nothing on a second run, through the command", async () => {
    expect.hasAssertions();

    const before = await snapshot();
    const command = await database.module.resolve(PatternsCommand, undefined, {
      strict: false,
    });
    await command.run();

    await expect(snapshot()).resolves.toStrictEqual(before);
  });

  it("holds by none a value missing from the database, negated too", async () => {
    expect.hasAssertions();

    const meandersOf = async (
      manager: EntityManager,
      slug: string,
    ): Promise<unknown[]> =>
      manager.query<unknown[]>(
        `SELECT link.meander_number FROM meanderaw.meander_tags AS link
         INNER JOIN meanderaw.tags AS tag ON tag.id = link.tag_id
         WHERE tag.slug = $1 ORDER BY 1`,
        [slug],
      );
    const rollback = new Error("roll back");

    await expect(
      database.dataSource.transaction(async (manager) => {
        const clasps = await meandersOf(manager, "clasps");
        // Clasps negate `rows-1`; double chains need two components.
        await manager.query(`DELETE FROM meanderaw.meanders WHERE rows = 1`);
        await manager.query(
          `DELETE FROM meanderaw.tags
           WHERE slug IN ('rows-1', 'betti-number-0-count-2')`,
        );

        await service.refreshTagsAndPatterns(manager);

        expect(clasps).not.toStrictEqual([]);
        await expect(meandersOf(manager, "clasps")).resolves.toStrictEqual(
          clasps,
        );
        await expect(
          meandersOf(manager, "double-chain"),
        ).resolves.toStrictEqual([]);

        throw rollback;
      }),
    ).rejects.toThrow(rollback);
  });

  it("restores a missing link and drops a wrong one, a dangling one and a stale view", async () => {
    expect.hasAssertions();

    const before = await linked();
    await query(
      `DELETE FROM meanderaw.meander_tags
       WHERE tag_id IN (SELECT id FROM meanderaw.tags WHERE slug = 'comb')`,
    );
    await query(
      `INSERT INTO meanderaw.meander_tags (meander_number, tag_id)
       SELECT $1::bigint, id FROM meanderaw.tags WHERE slug = 'dots'
       UNION ALL SELECT $1::bigint, 999999999`,
      [measured.length],
    );
    await query(
      `INSERT INTO meanderaw.views (slug, name, note, query)
       VALUES ('gone', 'Gone', 'Gone.', '{}')`,
    );

    await write();

    await expect(linked()).resolves.toStrictEqual(before);
    await expect(
      query(
        `SELECT 1 FROM meanderaw.meander_tags AS link
         WHERE NOT EXISTS (SELECT 1 FROM meanderaw.tags WHERE id = link.tag_id)`,
      ),
    ).resolves.toStrictEqual([]);
    await expect(
      database.dataSource.manager.countBy(View, { slug: "gone" }),
    ).resolves.toBe(0);
  });

  it("stores a view per definition that filters on its tag, as a query reads it", async () => {
    expect.hasAssertions();

    const views = await database.dataSource
      .getRepository(View)
      .find({ order: { rank: "ASC" } });

    expect(
      views.map((view) =>
        _.pick(view, ["name", "note", "query", "rank", "slug"]),
      ),
    ).toStrictEqual(
      PATTERN_DEFINITIONS.map(({ name, note, slug }, rank) => ({
        name,
        note,
        query: {
          filtering: {
            root: {
              condition: {
                field: "patterns",
                operator: "is",
                values: [slug],
              },
            },
          },
        },
        rank,
        slug,
      })),
    );
    expect(
      views.map(
        (view) =>
          queryInputSchema.parse({
            ...view.query,
            pagination: { page: 1, size: 1 },
          }).filtering,
      ),
    ).toStrictEqual(views.map((view) => view.query["filtering"]));
  });
});
