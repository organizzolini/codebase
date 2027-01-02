import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { connectDataSource } from "../../../../../../../../../testing/fixtures/fixture-persistence";
import { startPostgresContainer } from "../../../../../../../../../testing/postgres-container/postgres-container.utilities";
import { PostgresqlTablesService } from "../../../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { PostgresqlNormalizationTablesService } from "../../postgresql-normalization-tables.service";
import { PostgresqlNormalizationCountsService } from "../postgresql-normalization-dependencies/modules/postgresql-normalization-counts/postgresql-normalization-counts.service";
import { PostgresqlNormalizationDependenciesService } from "../postgresql-normalization-dependencies/postgresql-normalization-dependencies.service";
import { PostgresqlNormalizationJoinsService } from "../postgresql-normalization-joins/postgresql-normalization-joins.service";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationLinksService } from "./postgresql-normalization-links.service";

import type { StartedPostgresContainer } from "../../../../../../../../../testing/postgres-container/postgres-container.types";
import type { PostgresQuery } from "../../../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationForeignKey,
  PostgresNormalizationTested,
} from "../../../../postgresql-normalization.types";
import type { DataSource } from "typeorm";

/** What a run found. */
type Outcome = Pick<PostgresNormalizationTested, "findings" | "skipped">;

/** What fills each table, whose undeclared keys a row can break. */
const TABLES = {
  '"Mixed ""Case"""':
    '("Ci""ty", region, "Zip Code") AS SELECT i % 20 + 1, (i % 20 + 1) % 4 + 1, \'z\' || i % 20 + 1 FROM generate_series(1, 100) AS i',
  '"Mixed ""City"""':
    '("I""d", "Region Id", "Zip Code") AS SELECT i, i % 4 + 1, \'z\' || i FROM generate_series(1, 20) AS i',
  children_few: "(parent_id, active) AS VALUES (1, false), (2, true)",
  children_most:
    "(parent_id, active) AS SELECT i, i % 2 = 0 FROM generate_series(1, 10) AS i",
  cities:
    "(id, region_id, region_code) AS SELECT i::bigint, CASE WHEN i < 21 THEN i::bigint % 4 + 1 END, 'r' || i % 4 + 1 FROM generate_series(1, 21) AS i",
  cities_crowded:
    "(id, region_id) AS SELECT i, CASE WHEN i = 50 THEN 2 ELSE 1 END FROM generate_series(1, 50) AS i",
  countries: "(id) AS SELECT generate_series(1, 2)",
  families:
    "(id, active) AS SELECT i, i % 2 = 0 FROM generate_series(1, 10) AS i",
  lines:
    "(product_id, exact, dirty, mostly, rarely, constant, skewed, sparse, missing, payload, collated) AS SELECT i % 10 + 1, i % 10, CASE WHEN i = 7 THEN -1 ELSE i % 10 END, CASE WHEN i <= 30 THEN -1 ELSE i % 10 END, CASE WHEN i <= 50 THEN -1 ELSE i % 10 END, 'x', true, CASE WHEN i % 10 < 4 THEN i % 10 END, NULL::int, json_build_object(), (i % 10)::text COLLATE \"POSIX\" FROM generate_series(1, 100) AS i",
  lines_few:
    "(product_id, label) AS SELECT i, CASE i WHEN 19 THEN 'y' ELSE 'x' END FROM generate_series(1, 20) AS i",
  lines_many:
    "(product_id, label) AS SELECT i % 20 + 1, CASE i % 20 + 1 WHEN 19 THEN 'y' ELSE 'x' END FROM generate_series(1, 2000) AS i",
  lines_unlinked: "(product_id, exact) AS VALUES (NULL::int, 1), (NULL, 2)",
  lines_void: "(product_id, exact) AS SELECT 1, 1 WHERE false",
  memberships:
    "(tenant, account, title) AS SELECT i % 2, i % 5, i % 2 * 100 + i % 5 FROM generate_series(1, 50) AS i",
  plot_cities:
    "(tenant, id, region) AS SELECT i % 2, i, i / 2 % 4 FROM generate_series(0, 19) AS i",
  plot_regions:
    "(tenant, id) AS SELECT tenant, id FROM generate_series(0, 1) AS tenant, generate_series(0, 3) AS id",
  plots:
    "(tenant, city, region) AS SELECT i % 2, i % 20, i % 20 / 2 % 4 FROM generate_series(1, 100) AS i",
  products:
    "(id, exact, dirty, mostly, rarely, constant, skewed, sparse, missing, payload, collated) AS SELECT i + 1, i, i, i, i, 'x', i > 0, CASE WHEN i < 4 THEN i END, CASE WHEN i < 2 THEN i END, json_build_object(), i::text COLLATE \"C\" FROM generate_series(0, 9) AS i",
  products_few:
    "(id, label) AS SELECT i, CASE i WHEN 19 THEN 'y' WHEN 20 THEN 'z' ELSE 'x' END FROM generate_series(1, 20) AS i",
  regions:
    "(id, code, country_id) AS SELECT i, 'r' || i, i % 2 + 1 FROM generate_series(1, 4) AS i",
  sites:
    "(city_id, region_id, dirty_id, far_id, region_code, dirty_code, country_id) AS SELECT city, city % 4 + 1, CASE WHEN i = 8 THEN 1 ELSE city % 4 + 1 END, CASE WHEN i % 10 = 1 THEN (city + 1) % 4 + 1 ELSE city % 4 + 1 END, 'r' || city % 4 + 1, CASE WHEN i = 8 THEN 'r1' ELSE 'r' || city % 4 + 1 END, (city % 4 + 1) % 2 + 1 FROM (SELECT i, i % 20 + 1 AS city FROM generate_series(1, 100) AS i) AS numbered",
  sites_alike:
    "(city_id, region_id) AS SELECT 4, 1 FROM generate_series(1, 10) AS i",
  sites_crowded:
    "(city_id, region_id) AS SELECT i % 50 + 1, CASE WHEN i % 50 = 0 THEN 2 ELSE 1 END FROM generate_series(1, 1000) AS i",
  sites_empties:
    "(city_id, region_id, unlinked_id) AS SELECT CASE WHEN i <= 20 THEN i WHEN i = 21 THEN 21 WHEN i = 22 THEN 3 END, CASE WHEN i <> 22 THEN i % 4 + 1 END, NULL::int FROM generate_series(1, 23) AS i",
  sites_gaps:
    "(city_id, region_id, padding) AS SELECT CASE WHEN i % 10 = 0 THEN i / 10 % 20 + 1 END, (i / 10 % 20 + 1) % 4 + 1, repeat('x', 100) FROM generate_series(1, 20000) AS i",
  sites_large:
    "(city_id, region_id, padding) AS SELECT i % 20 + 1, (i % 20 + 1) % 4 + 1, repeat('x', 100) FROM generate_series(1, 20000) AS i",
  teams:
    "(tenant, account, title) AS SELECT tenant, account, tenant * 100 + account FROM generate_series(0, 1) AS tenant, generate_series(0, 4) AS account",
};

describe(PostgresqlNormalizationLinksService, () => {
  const quoting = new PostgresqlTablesService();
  const queries = new PostgresqlNormalizationQueryService(quoting);
  const service = new PostgresqlNormalizationTablesService(
    new PostgresqlNormalizationDependenciesService(
      new PostgresqlNormalizationCountsService(queries),
      queries,
    ),
    new PostgresqlNormalizationJoinsService(queries),
    new PostgresqlNormalizationLinksService(
      queries,
      new PostgresqlNormalizationReferencesService(),
      quoting,
    ),
    queries,
  );
  let container: StartedPostgresContainer;
  let dataSource: DataSource;

  const key = (
    columns: string[],
    referencedTable: string,
    referencedColumns = ["id"],
  ): PostgresNormalizationForeignKey => ({
    columns,
    referencedColumns,
    referencedTable: `fixture.${referencedTable}`,
  });

  const toRegion = [key(["city_id"], "cities"), key(["region_id"], "regions")];

  const shortcut = (
    table: string,
    direct: PostgresNormalizationForeignKey,
    path = toRegion,
  ): PostgresNormalizationCandidate => ({
    columns: direct.columns,
    kind: "shortcut-foreign-key",
    path,
    shortcut: direct,
    table: `fixture.${table}`,
  });

  const copy = (
    table: string,
    column: string,
    foreignKey = key(["product_id"], "products"),
  ): PostgresNormalizationCandidate => ({
    column,
    foreignKey,
    kind: "copied-parent-column",
    table: `fixture.${table}`,
  });

  /** Runs as the command will: read-only, in one transaction, table after table. */
  const runTest = async (
    candidates: PostgresNormalizationCandidate[],
    maximumRows = 1_000_000,
    wrap: (query: PostgresQuery) => PostgresQuery = (query) => query,
  ): Promise<Outcome> => {
    const runner = dataSource.createQueryRunner();
    try {
      await runner.query(
        "BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY",
      );
      await runner.query("SET LOCAL statement_timeout = '20s'");
      const { counted, findings, skipped } = await service.test(
        wrap(async (sql, parameters = []) =>
          runner.query(sql, [...parameters]),
        ),
        {
          candidates,
          catalog: {
            skipped: [],
            tables: [...new Set(candidates.map(({ table }) => table))].map(
              (name) => ({
                columns: [],
                estimatedRows: 0,
                foreignKeys: [],
                name,
                uniqueKeys: [],
              }),
            ),
          },
          skipped: [],
        },
        maximumRows,
      );

      return { findings, skipped: [...counted.skipped, ...skipped] };
    } finally {
      await runner.query("ROLLBACK");
      await runner.release();
    }
  };

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    dataSource = await connectDataSource(container.connection);
    for (const [name, definition] of Object.entries(TABLES)) {
      await dataSource.query(`CREATE TABLE fixture.${name} ${definition}`);
    }
  });

  afterAll(async () => {
    await dataSource.destroy();
    await container.stop();
  });

  describe("shortcut foreign keys", () => {
    it("observes two paths that always meet, across integer types", async () => {
      expect.hasAssertions();

      const candidate = shortcut("sites", key(["region_id"], "regions"));

      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [
          {
            candidate,
            grade: "observed",
            redundantCells: 100,
            rows: 100,
            score: 1,
          },
        ],
        skipped: [],
      });
    });

    it("grades one differing row near, and a tenth of them nothing", async () => {
      expect.hasAssertions();

      const near = shortcut("sites", key(["dirty_id"], "regions"));

      await expect(
        runTest([near, shortcut("sites", key(["far_id"], "regions"))]),
      ).resolves.toStrictEqual({
        findings: [
          {
            candidate: near,
            grade: "near",
            redundantCells: 100,
            rows: 100,
            score: 0.99,
          },
        ],
        skipped: [],
      });
    });

    it("compares target rows when the keys reference different columns", async () => {
      expect.hasAssertions();

      const { findings } = await runTest([
        shortcut("sites", key(["region_code"], "regions", ["code"])),
        shortcut("sites", key(["dirty_code"], "regions", ["code"])),
        shortcut("sites", key(["region_id"], "regions"), [
          key(["city_id"], "cities"),
          key(["region_code"], "regions", ["code"]),
        ]),
      ]);

      expect(findings.map(({ grade, score }) => [grade, score])).toStrictEqual([
        ["observed", 1],
        ["near", 0.99],
        ["observed", 1],
      ]);
    });

    it("follows a path of three steps", async () => {
      expect.hasAssertions();

      const { findings } = await runTest([
        shortcut("sites", key(["country_id"], "countries"), [
          ...toRegion,
          key(["country_id"], "countries"),
        ]),
      ]);

      expect(findings.map(({ grade, rows }) => [grade, rows])).toStrictEqual([
        ["observed", 100],
      ]);
    });

    it("counts no row with an empty step on either path", async () => {
      expect.hasAssertions();

      const unlinked = shortcut(
        "sites_empties",
        key(["unlinked_id"], "regions"),
      );
      const { findings } = await runTest([
        shortcut("sites_empties", key(["region_id"], "regions")),
        unlinked,
      ]);

      expect(findings.map(({ rows }) => rows)).toStrictEqual([20, undefined]);
      expect(findings[1]).toStrictEqual({
        candidate: unlinked,
        grade: "suspected",
      });
    });

    it("only suspects paths that meet at one row", async () => {
      expect.hasAssertions();

      const candidate = shortcut("sites_alike", key(["region_id"], "regions"));

      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [{ candidate, grade: "suspected" }],
        skipped: [],
      });
    });

    it("finds nothing where most rows reach one target anyway", async () => {
      expect.hasAssertions();

      // 980 rows reach region 1, and 960 agree.
      const candidate = shortcut(
        "sites_crowded",
        key(["region_id"], "regions"),
        [key(["city_id"], "cities_crowded"), key(["region_id"], "regions")],
      );

      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [],
        skipped: [],
      });
    });

    it("counts no column that the path starts from", async () => {
      expect.hasAssertions();

      const toPlotRegion = key(["tenant", "region"], "plot_regions", [
        "tenant",
        "id",
      ]);
      const { findings } = await runTest([
        shortcut("plots", toPlotRegion, [
          key(["tenant", "city"], "plot_cities", ["tenant", "id"]),
          toPlotRegion,
        ]),
      ]);

      expect(
        findings.map(({ grade, redundantCells }) => [grade, redundantCells]),
      ).toStrictEqual([["observed", 100]]);
    });

    it("says how many rows a sample held, those without a path too", async () => {
      expect.hasAssertions();

      const { findings } = await runTest(
        [shortcut("sites_gaps", key(["region_id"], "regions"))],
        8000,
      );
      const [{ redundantCells = 0, rows = 0, sampledRows = 0 } = {}] = findings;

      // A tenth of the 20,000 rows have a city.
      expect(sampledRows).toBeGreaterThan(rows * 8);
      expect((redundantCells * 20_000) / sampledRows).toBeGreaterThan(1500);
      expect((redundantCells * 20_000) / sampledRows).toBeLessThan(2500);
    });

    it("samples a child table over the maximum", async () => {
      expect.hasAssertions();

      const { findings, skipped } = await runTest(
        [shortcut("sites_large", key(["region_id"], "regions"))],
        4000,
      );

      expect(skipped).toStrictEqual([]);
      expect(findings.map(({ grade, score }) => [grade, score])).toStrictEqual([
        ["sampled", 1],
      ]);
      expect(findings[0]?.rows).toBeLessThan(10_000);
    });
  });

  describe("copied parent columns", () => {
    it("observes a copy that always matches, without calling it a snapshot", async () => {
      expect.hasAssertions();

      const candidate = copy("lines", "exact");

      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [
          {
            candidate,
            grade: "observed",
            redundantCells: 100,
            rows: 100,
            score: 1,
          },
        ],
        skipped: [],
      });
    });

    it("calls one that matches in 95% of its rows near, and one that does in fewer nothing", async () => {
      expect.hasAssertions();

      const { findings } = await runTest([
        copy("lines", "dirty"),
        copy("lines", "mostly"),
        copy("lines", "rarely"),
      ]);

      expect(
        findings.map(({ candidate, grade, score }) => [
          candidate,
          grade,
          score,
        ]),
      ).toStrictEqual([[copy("lines", "dirty"), "near", 0.99]]);
    });

    it("finds nothing in matches that the commonest value explains", async () => {
      expect.hasAssertions();

      // `skewed` and `missing` match in 90 and 80 rows, as their commonest value would.
      const candidates = [copy("lines", "skewed"), copy("lines", "missing")];

      await expect(runTest(candidates)).resolves.toStrictEqual({
        findings: [],
        skipped: [],
      });
    });

    it("finds nothing in an inexact copy that luck explains in so few rows", async () => {
      expect.hasAssertions();

      // In both, 95% of the rows agree, and the commonest value is in 90%.
      const toProduct = key(["product_id"], "products_few");
      const many = copy("lines_many", "label", toProduct);
      const { findings } = await runTest([
        copy("lines_few", "label", toProduct),
        many,
      ]);

      expect(
        findings.map(({ candidate, grade }) => [candidate, grade]),
      ).toStrictEqual([[many, "near"]]);
    });

    it("only suspects a constant, and agreement in too few rows", async () => {
      expect.hasAssertions();

      const toFamily = key(["parent_id"], "families");
      const few = copy("children_few", "active", toFamily);
      const constant = copy("lines", "constant");

      // Two values agree by luck in 2 rows, yet hardly in 10.
      const { findings } = await runTest([
        few,
        copy("children_most", "active", toFamily),
        constant,
      ]);

      expect(findings.map(({ grade }) => grade)).toStrictEqual([
        "suspected",
        "observed",
        "suspected",
      ]);
      expect(findings[0]).toStrictEqual({ candidate: few, grade: "suspected" });
    });

    it("matches empty with empty, and counts filled cells alone", async () => {
      expect.hasAssertions();

      const { findings } = await runTest([copy("lines", "sparse")]);

      expect(
        findings.map(({ grade, redundantCells, rows }) => [
          grade,
          rows,
          redundantCells,
        ]),
      ).toStrictEqual([["observed", 100, 40]]);
    });

    it("joins a key of two columns on both", async () => {
      expect.hasAssertions();

      const { findings } = await runTest([
        copy(
          "memberships",
          "title",
          key(["account", "tenant"], "teams", ["account", "tenant"]),
        ),
      ]);

      expect(findings.map(({ grade, rows }) => [grade, rows])).toStrictEqual([
        ["observed", 50],
      ]);
    });

    it("only suspects a copy no row links to a parent", async () => {
      expect.hasAssertions();

      const candidate = copy("lines_unlinked", "exact");

      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [{ candidate, grade: "suspected" }],
        skipped: [],
      });
    });
  });

  describe("what cannot be tested", () => {
    it("skips columns that cannot be compared and tests the others", async () => {
      expect.hasAssertions();

      const { findings, skipped } = await runTest([
        copy("lines", "payload"),
        copy("lines", "collated"),
        copy("lines", "exact"),
      ]);

      expect(findings.map(({ candidate }) => candidate)).toStrictEqual([
        copy("lines", "exact"),
      ]);
      expect(skipped).toStrictEqual([
        {
          columns: ["payload"],
          reason: "a type that Postgres cannot compare",
          table: "fixture.lines",
        },
        {
          columns: ["collated"],
          reason: "columns whose collations differ",
          table: "fixture.lines",
        },
      ]);
    });

    it("only suspects a shortcut whose path starts from all of its columns", async () => {
      expect.hasAssertions();

      const candidate = shortcut("plots", key(["tenant"], "plot_regions"), [
        key(["tenant", "city"], "plot_cities", ["tenant", "id"]),
        key(["tenant"], "plot_regions"),
      ]);

      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [{ candidate, grade: "suspected" }],
        skipped: [],
      });
    });

    it("suspects what an empty table leaves open, and says it is empty", async () => {
      expect.hasAssertions();

      const candidate = copy("lines_void", "exact");

      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [{ candidate, grade: "suspected" }],
        skipped: [{ reason: "it holds no rows", table: "fixture.lines_void" }],
      });
    });

    it("goes on after a canceled query", async () => {
      expect.hasAssertions();

      const region = shortcut("sites", key(["region_id"], "regions"));
      const { findings, skipped } = await runTest(
        [shortcut("sites", key(["dirty_id"], "regions")), region],
        undefined,
        (query) => async (sql, parameters) => {
          if (sql.includes('"dirty_id"')) {
            await query("SET LOCAL statement_timeout = '50ms'");
            return query("SELECT pg_sleep(10)");
          }
          return query(sql, parameters);
        },
      );

      expect(findings.map(({ candidate }) => candidate)).toStrictEqual([
        region,
      ]);
      expect(skipped).toStrictEqual([
        {
          columns: ["dirty_id"],
          reason: "a query was canceled, for example by the statement timeout",
          table: "fixture.sites",
        },
      ]);
    });

    it("lists the links that a table's time leaves, and suspects none", async () => {
      expect.hasAssertions();

      const tested = await runTest(
        [
          copy("lines", "exact"),
          copy("lines", "dirty"),
          copy("lines", "mostly"),
        ],
        undefined,
        (query) => async (sql, parameters) => {
          const rows = await query(sql, parameters);
          // The time is up as the first link is done.
          if (sql.includes('"exact"')) {
            vi.useFakeTimers({ now: Date.now() + 120_000, toFake: ["Date"] });
          }
          return rows;
        },
      );
      vi.useRealTimers();

      expect(tested.findings.map(({ candidate }) => candidate)).toStrictEqual([
        copy("lines", "exact"),
      ]);
      expect(tested.skipped).toStrictEqual([
        {
          columns: ["dirty", "mostly"],
          reason: "some of its tests, since a table gets 2 minutes",
          table: "fixture.lines",
        },
      ]);
    });

    it("lists a table or a parent that another session dropped", async () => {
      const { findings, skipped } = await runTest([
        copy("absent", "exact"),
        copy("lines", "exact", key(["product_id"], "absent")),
      ]);

      // What the schema hints at stands.
      expect(findings.map(({ grade }) => grade)).toStrictEqual(["suspected"]);
      expect(skipped).toStrictEqual([
        {
          reason: "it changed while the run was going on",
          table: "fixture.absent",
        },
        {
          columns: ["exact"],
          reason: "it changed while the run was going on",
          table: "fixture.lines",
        },
      ]);
    });

    it.each(["lines", "products"])(
      "rethrows any other error, first met at %s",
      async (table) => {
        expect.hasAssertions();

        await expect(
          runTest(
            [copy("lines", "exact")],
            undefined,
            (query) => async (sql, parameters) => {
              if (sql.includes(`"${table}"`))
                throw new Error("connection lost");
              return query(sql, parameters);
            },
          ),
        ).rejects.toThrow("connection lost");
      },
    );

    it("quotes every name", async () => {
      expect.hasAssertions();

      const toCity = key(['Ci"ty'], 'Mixed "City"', ['I"d']);
      const { findings } = await runTest([
        shortcut('Mixed "Case"', key(["region"], "regions"), [
          toCity,
          key(["Region Id"], "regions"),
        ]),
        copy('Mixed "Case"', "Zip Code", toCity),
      ]);

      expect(findings.map(({ grade }) => grade)).toStrictEqual([
        "observed",
        "observed",
      ]);
    });

    it("leaves other kinds of candidate alone", async () => {
      expect.hasAssertions();

      await expect(
        runTest([
          {
            columns: ["tags"],
            kind: "repeated-group",
            table: "fixture.lines",
          },
        ]),
      ).resolves.toStrictEqual({ findings: [], skipped: [] });
    });
  });
});
