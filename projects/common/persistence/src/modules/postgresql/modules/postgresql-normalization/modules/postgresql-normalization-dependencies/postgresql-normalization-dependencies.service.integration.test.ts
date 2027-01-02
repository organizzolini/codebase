import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { connectDataSource } from "../../../../../../../testing/fixtures/fixture-persistence";
import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { startPostgresContainer } from "../../../postgresql-container/postgresql-container.utilities";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationDoubtsService } from "./modules/postgresql-normalization-doubts/postgresql-normalization-doubts.service";
import { PostgresqlNormalizationListsService } from "./modules/postgresql-normalization-lists/postgresql-normalization-lists.service";
import { PostgresqlNormalizationMeasureService } from "./modules/postgresql-normalization-measure/postgresql-normalization-measure.service";
import { PostgresqlNormalizationSupportService } from "./modules/postgresql-normalization-support/postgresql-normalization-support.service";
import { PostgresqlNormalizationDependenciesService } from "./postgresql-normalization-dependencies.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type { StartedPostgresContainer } from "../../../postgresql-container/postgresql-container.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationLimits,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationQuery } from "../postgresql-normalization-query/postgresql-normalization-query.types";
import type { DataSource } from "typeorm";

const LIMITS = { maximumRows: 1_000_000, minimumSupport: 2 };

/** Each table's columns, and the query that fills it. */
const TABLES = {
  '"Mixed ""Case"""':
    '("Zip Code" varchar(5), "Ci""ty" jsonb, "Open" boolean, tags int[], price money, bits bit(2)) AS SELECT (i % 3)::text, jsonb_build_object(\'city\', i % 3), i % 3 = 0, ARRAY[i % 3, NULL], (i % 3)::money, (i % 3)::bit(2) FROM generate_series(1, 30) AS i',
  branches:
    "(branch, bank) AS SELECT CASE WHEN i = 7 THEN 2 ELSE i % 2 END, CASE WHEN i = 7 THEN 1 ELSE i % 2 END FROM generate_series(0, 199) AS i",
  combined:
    "(a, b, both_parts, a_only, noise) AS SELECT i % 4, i / 4 % 4, (i % 4) * 10 + i / 4 % 4, (i % 4) * 7, i FROM generate_series(0, 63) AS i",
  constants:
    "(zip, country, missing, mostly_missing) AS SELECT i % 3, 'x', NULL::int, CASE WHEN i % 3 = 0 THEN 1 END FROM generate_series(1, 60) AS i",
  crossed:
    "(teacher, course, book) AS SELECT t, c, b FROM generate_series(1, 4) AS t, generate_series(1, 3) AS c, generate_series(1, 4) AS b WHERE t < 4 OR c * b = 1",
  crossed_constant:
    "(a, b, c, d) AS SELECT a, 1, c, d FROM generate_series(1, 5) AS a, generate_series(1, 3) AS c, generate_series(1, 5) AS d",
  crossed_few:
    "(teacher, course, book) AS SELECT t, CASE WHEN t < 4 THEN c ELSE t END, CASE WHEN t < 4 THEN b ELSE t END FROM generate_series(1, 60) AS t, generate_series(1, 3) AS c, generate_series(1, 3) AS b WHERE t < 4 OR c * b = 1",
  crossed_missing:
    "(teacher, course, book) AS VALUES (1, 'a', 'p'), (1, 'a', 'q'), (1, 'b', 'p'), (2, 'a', 'p'), (2, 'b', 'p'), (2, 'a', 'q'), (2, 'b', 'q')",
  crossed_never:
    "(teacher, course, book) AS VALUES (1, 'a', 'p'), (1, 'a', 'q'), (2, 'a', 'p'), (2, 'b', 'p')",
  crossed_once:
    "(teacher, course, book) AS SELECT t, t % 7 + c, t % 5 + b FROM generate_series(1, 60) AS t, generate_series(0, 1) AS c, generate_series(0, 1) AS b WHERE t = 1 OR c + b = 0",
  crossed_twice:
    "(teacher, course, book) AS SELECT t, c, b FROM generate_series(1, 2) AS t, generate_series(1, 2) AS c, generate_series(1, 2) AS b",
  crossed_wide:
    "(a, b, c, d) AS SELECT a, b, c, d FROM generate_series(1, 6) AS a, generate_series(1, 2) AS b, generate_series(1, 2) AS c, generate_series(1, 2) AS d WHERE c = d OR b = 1",
  dirty:
    "(zip, city, noisy) AS SELECT i / 100, CASE WHEN i = 7 THEN 1 ELSE i / 100 END, CASE WHEN i % 20 = 7 THEN 1 - i / 100 ELSE i / 100 END FROM generate_series(0, 199) AS i",
  dirty_once:
    "(zip, closed) AS SELECT i % 10, (i = 5)::int FROM generate_series(1, 200) AS i",
  empties:
    "(zip, city, mixed, region) AS SELECT filled.* FROM generate_series(1, 10), (VALUES (1, 'a', 'a', NULL), (1, 'a', NULL, NULL), (2, 'b', 'b', 'r'), (2, 'b', 'b', 'r'), (NULL, 'c', 'c', 's'), (NULL, 'd', 'd', 't')) AS filled",
  empties_once:
    "(zip, code) AS SELECT CASE WHEN i < 150 THEN i / 10 ELSE i END, CASE WHEN i = 0 OR i >= 150 THEN i END FROM generate_series(0, 199) AS i",
  exact:
    "(zip, city) AS SELECT i % 5, 'c' || i % 5 % 3 FROM generate_series(1, 15) AS i",
  filled_pairs:
    "(a, b, both_parts) AS SELECT CASE WHEN i < 20000 THEN i % 100 ELSE i END, CASE WHEN i < 20000 THEN i / 100 % 10 END, CASE WHEN i < 20000 THEN i % 1000 ELSE i END FROM generate_series(0, 119999) AS i",
  gaps: "(zip, city, padding) AS SELECT CASE WHEN i % 10 = 0 THEN i / 10 % 20 END, i / 10 % 20 % 7, repeat('x', 100) FROM generate_series(0, 39999) AS i",
  large:
    "(zip, city, dirty, noise, padding) AS SELECT i % 3000, i % 3000 % 97, CASE WHEN i % 499 = 0 THEN -1 ELSE i % 3000 % 97 END, i * 7919 % 1009, repeat('x', 100) FROM generate_series(0, 119999) AS i",
  luck_few:
    "(shelf, note) AS VALUES ('x', 'p'), ('x', 'p'), ('y', 'q'), ('y', 'q')",
  luck_one:
    "(shelf, note) AS SELECT CASE WHEN i = 500 THEN -1 ELSE i % 97 END, CASE WHEN i = 500 THEN 'x' END FROM generate_series(1, 1000) AS i",
  medium:
    "(zip, city, dirty, noise, padding) AS SELECT i % 1000, i % 1000 % 97, CASE WHEN i % 499 = 0 THEN -1 ELSE i % 1000 % 97 END, i, repeat('x', 100) FROM generate_series(0, 39999) AS i",
  mixed_types:
    "(zip, city, payload, place) AS SELECT i % 2, i % 2, json_build_object(), point(1, 1) FROM generate_series(1, 40) AS i",
  remarks:
    "(remark, title, zip, city, motto, code, kind, part, words) AS SELECT 'one of ' || i % 6 || ' remarks, all alike', 'New ' || i % 6, i % 6, i % 6 % 4, CASE WHEN i % 6 = 0 THEN 'x' ELSE '' END, CASE WHEN i % 6 < 2 THEN 'c' || i % 6 ELSE '' END, CASE WHEN i % 6 < 2 THEN i % 6 ELSE 9 END, '', ARRAY['one of', 'them all', 'alike or ' || i % 6] FROM generate_series(1, 60) AS i",
  scattered:
    "(zip, street, house, city, district) AS SELECT i % 10000, i % 10000 / 100, i % 100, i % 10000 * 7 % 101, i % 10000 / 1000 FROM generate_series(0, 39999) AS i",
  skewed:
    "(zip, city) AS SELECT CASE WHEN i * 7 % 1000 < 24 THEN 0 ELSE 1 + i % 200000 END, CASE WHEN i * 7 % 1000 < 24 THEN i % 1009 ELSE i % 200000 % 97 END FROM generate_series(0, 399999) AS i",
  sparse:
    "(zip, city) AS SELECT i % 10, i % 10 FROM generate_series(1, 19) AS i",
  sparse_dirty:
    "(zip, city) AS SELECT i % 667, CASE WHEN i = 7 THEN -1 ELSE i % 667 % 9 END FROM generate_series(1, 1000) AS i",
  sparse_large:
    "(a, b, c, d) AS SELECT i % 90000, i % 90007, CASE WHEN i > 99 THEN i % 90011 END, i % 90017 FROM generate_series(1, 110000) AS i",
  tiny: "(zip, city) AS SELECT i % 20, i % 20 FROM generate_series(1, 200) AS i",
  twins:
    "(zip, city) AS SELECT CASE WHEN i < 12 THEN i % 3 ELSE 100 + i / 2 END, CASE WHEN i < 12 THEN i % 3 END FROM generate_series(0, 311) AS i",
  unrepeated:
    "(shelf, note) AS SELECT i / 2, CASE WHEN i < 20 THEN i / 2 END FROM generate_series(0, 18) AS i WHERE i % 2 = 0 UNION ALL SELECT 99, NULL FROM generate_series(1, 30)",
  void: "(zip int, city int) AS SELECT 1, 1 WHERE false",
};

describe(PostgresqlNormalizationDependenciesService, () => {
  const queries = new PostgresqlNormalizationQueryService(
    new PostgresqlTablesService(),
  );
  const service = new PostgresqlNormalizationDependenciesService(
    new PostgresqlNormalizationDoubtsService(queries),
    queries,
    new PostgresqlNormalizationListsService(queries),
    new PostgresqlNormalizationMeasureService(queries),
    new PostgresqlNormalizationSupportService(queries),
  );
  let container: StartedPostgresContainer;
  let dataSource: DataSource;

  const dependency = (
    table: string,
    determinant: string[],
    dependents: string[],
  ): PostgresNormalizationCandidate => ({
    breaks: "3NF/BCNF",
    dependents,
    determinant,
    kind: "dependency",
    table: `fixture.${table}`,
  });

  const lists = (
    table: string,
    determinant: string[],
    left: string[],
    right: string[],
  ): PostgresNormalizationCandidate => ({
    determinant,
    kind: "independent-lists",
    lists: [left, right],
    table: `fixture.${table}`,
  });

  /** What the rows, all of them read, contradict. */
  const refute = (
    ...candidates: PostgresNormalizationCandidate[]
  ): PostgresNormalizationTested["refuted"] =>
    candidates.map((candidate) => ({ candidate, sampled: false }));

  /** Runs as the command will: read-only, in one transaction. */
  const runTest = async (
    candidates: PostgresNormalizationCandidate[],
    limits: Partial<PostgresNormalizationLimits> = {},
    wrap: (query: PostgresQuery) => PostgresNormalizationQuery = (query) =>
      query,
  ): Promise<PostgresNormalizationTested> => {
    const runner = dataSource.createQueryRunner();
    try {
      await runner.query(
        "BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY",
      );
      await runner.query("SET LOCAL statement_timeout = '20s'");
      return await service.test(
        wrap(async (sql, parameters = []) =>
          runner.query(sql, [...parameters]),
        ),
        candidates,
        { ...LIMITS, ...limits },
      );
    } finally {
      await runner.query("ROLLBACK");
      await runner.release();
    }
  };

  /** Each finding as `zip -> city`, with its grade. */
  const summarize = ({ findings }: PostgresNormalizationTested): string[] =>
    findings.map(({ candidate, grade }) =>
      candidate.kind === "dependency"
        ? `${candidate.determinant.join("+")} -> ${candidate.dependents.join("+")} ${grade}`
        : `${candidate.kind} ${grade}`,
    );

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    dataSource = await connectDataSource(container.connection);
    for (const [name, definition] of Object.entries(TABLES)) {
      const [columns = "", rows = ""] = definition.split(
        / AS (?=SELECT|VALUES)/u,
      );
      const isTyped = / (?:int|jsonb)\b/u.test(columns);
      await dataSource.query(
        isTyped
          ? `CREATE TABLE fixture.${name} ${columns}`
          : `CREATE TABLE fixture.${name} ${columns} AS ${rows}`,
      );
      if (isTyped) {
        await dataSource.query(`INSERT INTO fixture.${name} ${rows}`);
      }
    }
    await dataSource.query(
      "CREATE TABLE fixture.parted (zip int, city int, padding text) PARTITION BY HASH (zip)",
    );
    for (const remainder of [0, 1]) {
      await dataSource.query(
        `CREATE TABLE fixture.parted_${String(remainder)} PARTITION OF fixture.parted FOR VALUES WITH (MODULUS 2, REMAINDER ${String(remainder)})`,
      );
    }
    await dataSource.query(
      "INSERT INTO fixture.parted SELECT zip, city, padding FROM fixture.large",
    );
  });

  afterAll(async () => {
    await dataSource.destroy();
    await container.stop();
  });

  describe("dependencies that hold", () => {
    it("reports support, redundant cells, and the dependent alone", async () => {
      expect.hasAssertions();

      await expect(
        runTest([dependency("exact", ["zip"], ["city"])]),
      ).resolves.toStrictEqual({
        findings: [
          {
            candidate: dependency("exact", ["zip"], ["city"]),
            grade: "observed",
            redundantCells: 10,
            rows: 15,
            score: 1,
            support: 3,
          },
        ],
        refuted: [],
        skipped: [],
      });
    });

    it("leaves out 19 rows over 10 values, until the minimum allows them", async () => {
      expect.hasAssertions();

      const candidates = [dependency("sparse", ["zip"], ["city"])];

      await expect(runTest(candidates)).resolves.toStrictEqual({
        findings: [],
        refuted: [],
        skipped: [],
      });

      const { findings } = await runTest(candidates, { minimumSupport: 1.9 });

      expect(findings.map(({ support }) => support)).toStrictEqual([1.9]);
    });

    it("ignores rows without a determinant, and empty dependents' cells", async () => {
      expect.hasAssertions();

      const tested = await runTest([
        dependency("empties", ["zip"], ["city", "mixed", "region"]),
      ]);

      // `mixed` is both filled and empty where zip is 1.
      expect(
        tested.findings.map(({ candidate, redundantCells, rows }) => [
          candidate,
          rows,
          redundantCells,
        ]),
      ).toStrictEqual([
        [dependency("empties", ["zip"], ["city"]), 40, 38],
        [dependency("empties", ["zip"], ["region"]), 40, 19],
      ]);
    });

    it("says nothing of a constant column, on either side", async () => {
      expect.hasAssertions();

      const tested = await runTest([
        dependency("constants", ["country"], ["zip", "missing"]),
        dependency("constants", ["missing"], ["zip", "country"]),
        dependency(
          "constants",
          ["zip"],
          ["country", "missing", "mostly_missing"],
        ),
      ]);

      expect(summarize(tested)).toStrictEqual([
        "zip -> mostly_missing observed",
      ]);
    });

    it("quotes names and compares every type that can be", async () => {
      expect.hasAssertions();

      const tested = await runTest([
        dependency(
          'Mixed "Case"',
          ["Zip Code"],
          ['Ci"ty', "Open", "tags", "price", "bits"],
        ),
        dependency('Mixed "Case"', ['Ci"ty', "price"], ["bits"]),
      ]);

      expect(tested.skipped).toStrictEqual([]);
      expect(summarize(tested)).toStrictEqual([
        'Zip Code -> Ci"ty observed',
        "Zip Code -> Open observed",
        "Zip Code -> tags observed",
        "Zip Code -> price observed",
        "Zip Code -> bits observed",
        'Ci"ty+price -> bits observed',
      ]);
    });

    it("tests dependents of both forms with one grouped query", async () => {
      expect.hasAssertions();

      const statements: string[] = [];
      const partial: PostgresNormalizationCandidate = {
        breaks: "2NF",
        dependents: ["a_only"],
        determinant: ["a"],
        kind: "dependency",
        table: "fixture.combined",
      };
      const tested = await runTest(
        [partial, dependency("combined", ["a"], ["b", "noise"])],
        {},
        (query) => async (sql, parameters) => {
          statements.push(sql);
          return query(sql, parameters);
        },
      );

      expect(tested.findings.map(({ candidate }) => candidate)).toStrictEqual([
        partial,
      ]);
      expect(
        statements.filter((sql) => sql.includes("count(DISTINCT")),
      ).toHaveLength(1);
    });

    it("counts the cells of both sides of a two-way dependency", async () => {
      expect.hasAssertions();

      const { findings } = await runTest([
        dependency("tiny", ["city"], ["zip"]),
        dependency("tiny", ["zip"], ["city"]),
      ]);

      expect(
        findings.map((finding) => [finding.grade, finding.redundantCells]),
      ).toStrictEqual([
        ["observed", 180],
        ["observed", 180],
      ]);
    });
  });

  describe("dependencies that luck explains", () => {
    it.each([
      // The one note has a shelf of its own, and every other is empty.
      ["luck_one", "a column filled once"],
      ["luck_few", "two notes in four rows"],
      // Every note that is filled is filled once.
      ["unrepeated", "no cell that repeats"],
    ])("leaves %s undecided, for %s", async (table) => {
      expect.hasAssertions();

      const candidate = dependency(table, ["shelf"], ["note"]);

      await expect(
        runTest([candidate], { minimumSupport: 1 }),
      ).resolves.toStrictEqual({ findings: [], refuted: [], skipped: [] });
    });

    it("finds one side when the opposite is undecided", async () => {
      expect.hasAssertions();

      const { findings } = await runTest([
        dependency("twins", ["zip"], ["city"]),
        dependency("twins", ["city"], ["zip"]),
      ]);

      // Most cities are empty, which luck alone makes agree.
      expect(
        findings.map(({ candidate, grade, redundantCells }) => [
          candidate,
          grade,
          redundantCells,
        ]),
      ).toStrictEqual([
        [dependency("twins", ["city"], ["zip"]), "observed", 9],
      ]);
    });
  });

  describe("dependencies that may be no rule", () => {
    it.each([
      [["zip"], "city", undefined],
      [["title"], "city", undefined],
      [["remark"], "city", { blank: false, prose: ["remark"] }],
      // 9 of its 58 repeats are written.
      [["zip"], "motto", { blank: true, prose: [] }],
      [["remark"], "motto", { blank: true, prose: ["remark"] }],
      // 18 of its 57 repeats are of a code that is written.
      [["code"], "kind", { blank: true, prose: [] }],
      // One part of two is filled, which is enough to give a city.
      [["zip", "part"], "city", undefined],
      // A list of words is no prose.
      [["words"], "city", undefined],
    ])("tells from %j and %s: %o", async (determinant, dependent, doubts) => {
      expect.hasAssertions();

      const { findings } = await runTest([
        dependency("remarks", determinant, [dependent]),
      ]);

      expect(findings).toHaveLength(1);
      expect(findings[0]?.doubts).toStrictEqual(doubts);
      expect(Object.hasOwn(findings[0] ?? {}, "doubts")).toBe(
        doubts !== undefined,
      );
    });

    it("reads each determining column once, and a sample of a large table", async () => {
      expect.hasAssertions();

      const statements: string[] = [];
      const { findings } = await runTest(
        [dependency("medium", ["zip"], ["city", "dirty"])],
        { maximumRows: 20_000 },
        (query) => async (sql, parameters) => {
          statements.push(sql);
          return query(sql, parameters);
        },
      );

      expect(findings).toHaveLength(1);
      expect(
        statements.filter((sql) => sql.includes("AS prose")),
      ).toStrictEqual([expect.stringContaining("TABLESAMPLE")]);
    });
  });

  describe("dependencies that hold one way and nearly the other", () => {
    const exact = dependency("branches", ["branch"], ["bank"]);
    const near = dependency("branches", ["bank"], ["branch"]);

    it.each([
      {
        candidates: [exact, near],
        expected: [
          ["observed", 197],
          ["near", 197],
        ],
      },
      {
        candidates: [near, exact],
        expected: [
          ["near", 197],
          ["observed", 197],
        ],
      },
    ])(
      "counts the cells of each side: $expected",
      async ({ candidates, expected }) => {
        expect.hasAssertions();

        const { findings } = await runTest(candidates);

        expect(
          findings.map((finding) => [finding.grade, finding.redundantCells]),
        ).toStrictEqual(expected);
      },
    );
  });

  describe("dependencies of pairs", () => {
    it("reports only the smallest determinant, in any order", async () => {
      expect.hasAssertions();

      const candidates = [
        dependency("combined", ["a"], ["both_parts", "a_only"]),
        dependency("combined", ["b"], ["both_parts", "a_only"]),
        dependency("combined", ["a", "b"], ["both_parts", "a_only"]),
        dependency("combined", ["a", "noise"], ["a_only"]),
      ];
      const expected = ["a -> a_only observed", "a+b -> both_parts observed"];

      expect(summarize(await runTest(candidates))).toStrictEqual(expected);
      expect(summarize(await runTest(candidates.toReversed()))).toStrictEqual(
        expected,
      );
    });

    it("does not repeat a near dependency for every pair around it", async () => {
      expect.hasAssertions();

      const tested = await runTest([
        dependency("dirty", ["zip"], ["city"]),
        dependency("dirty", ["noisy", "zip"], ["city"]),
      ]);

      expect(summarize(tested)).toStrictEqual(["zip -> city near"]);
    });
  });

  describe("dependencies that almost hold", () => {
    it("scores one contradicting row in 200 as worked out by hand", async () => {
      expect.hasAssertions();

      // Pairs of (zip, city) hold 99, 1, and 100 rows; cities hold 99 and 101.
      const purity = ((99 ** 2 + 1 ** 2) / 100 + 100 ** 2 / 100) / 200;
      const spread = (99 ** 2 + 101 ** 2) / 200 ** 2;

      expect(purity).toBeCloseTo(0.9901, 12);
      expect(spread).toBeCloseTo(0.500_05, 12);

      const { findings } = await runTest([
        dependency("dirty", ["zip"], ["city", "noisy"]),
      ]);

      // 1 - 0.0099 / 0.49995 * 199 / 198
      expect(findings[0]?.score).toBeCloseTo(0.980_098_01, 8);
      expect(findings).toStrictEqual([
        {
          candidate: dependency("dirty", ["zip"], ["city"]),
          grade: "near",
          redundantCells: 197,
          rows: 200,
          score: findings[0]?.score,
          support: 100,
        },
      ]);
    });
  });

  describe("dependencies that the rows contradict", () => {
    it.each([
      ["in most rows", "combined", "a", "noise", {}],
      ["no less often than chance would", "dirty_once", "zip", "closed", {}],
      [
        "where the dependent repeats no value",
        "empties_once",
        "zip",
        "code",
        {},
      ],
      ["in a small sample of a large table", "large", "zip", "noise", {}],
      ["in the sample read", "medium", "zip", "dirty", { maximumRows: 20_000 }],
    ] as const)(
      "are refuted %s",
      async (_, table, determinant, dependent, limits) => {
        expect.hasAssertions();

        const candidate = dependency(table, [determinant], [dependent]);

        await expect(runTest([candidate], limits)).resolves.toMatchObject({
          findings: [],
          refuted: [{ candidate, sampled: "maximumRows" in limits }],
        });
      },
    );

    it.each<[string, PostgresNormalizationCandidate[]]>([
      [
        "holds with too few repeated values",
        [dependency("sparse", ["zip"], ["city"])],
      ],
      [
        "nearly holds with too few repeated values",
        [dependency("sparse_dirty", ["zip"], ["city"])],
      ],
      [
        "has one value to depend on it",
        [dependency("constants", ["zip"], ["country"])],
      ],
      [
        "has no row with a determinant",
        [dependency("constants", ["missing"], ["zip"])],
      ],
      [
        "a smaller dependency covers",
        [
          dependency("combined", ["a"], ["a_only"]),
          dependency("combined", ["a", "b"], ["a_only"]),
        ],
      ],
      [
        "a smaller near dependency covers",
        [
          dependency("dirty", ["zip"], ["city"]),
          dependency("dirty", ["zip", "noisy"], ["city"]),
        ],
      ],
      [
        "smaller lists cover",
        [
          lists("crossed_constant", ["a"], ["b", "c"], ["d"]),
          lists("crossed_constant", ["a", "b"], ["c"], ["d"]),
        ],
      ],
    ])("are not refuted by what %s", async (_, candidates) => {
      const { refuted } = await runTest(candidates);

      expect(refuted).toStrictEqual([]);
    });
  });

  describe("large tables", () => {
    it("keeps near dependencies of a table read in full", async () => {
      expect.hasAssertions();

      const tested = await runTest([
        dependency("large", ["zip"], ["city", "dirty", "noise"]),
      ]);

      expect(summarize(tested)).toStrictEqual([
        "zip -> city observed",
        "zip -> dirty near",
      ]);
      expect(tested.findings[0]).toMatchObject({
        redundantCells: 117_000,
        rows: 120_000,
        support: 40,
      });
    });

    it.each(["large", "medium", "parted"])(
      "only samples %s when it is over the maximum, always alike",
      async (table) => {
        expect.hasAssertions();

        const candidates = [
          dependency(
            table,
            ["zip"],
            table === "parted" ? ["city"] : ["city", "dirty", "noise"],
          ),
        ];
        const tested = await runTest(candidates, { maximumRows: 30_000 });

        expect(summarize(tested)).toStrictEqual(["zip -> city sampled"]);
        expect(tested.findings[0]?.rows).toBeGreaterThan(15_000);
        expect(tested.findings[0]?.rows).toBeLessThan(45_000);
        await expect(
          runTest(candidates, { maximumRows: 30_000 }),
        ).resolves.toStrictEqual(tested);
      },
    );

    it("says how many rows a sample held, those with an empty determinant too", async () => {
      expect.hasAssertions();

      const { findings } = await runTest(
        [dependency("gaps", ["zip"], ["city"])],
        { maximumRows: 20_000 },
      );
      const [{ redundantCells = 0, rows = 0, sampledRows = 0 } = {}] = findings;

      // A tenth of the 40,000 rows have a zip.
      expect(sampledRows).toBeGreaterThan(rows * 8);
      expect((redundantCells * 40_000) / sampledRows).toBeGreaterThan(3000);
      expect((redundantCells * 40_000) / sampledRows).toBeLessThan(5000);
    });

    it("keeps a near dependency whose dirt fills a small sample's groups", async () => {
      expect.hasAssertions();

      // One zip holds 2.4% of the rows, all dirty; every other holds 2 rows.
      const { findings } = await runTest([
        dependency("skewed", ["zip"], ["city"]),
      ]);

      expect(findings.map(({ grade }) => grade)).toStrictEqual(["near"]);
      expect(findings[0]?.score).toBeCloseTo(0.953, 2);
    });

    it("rules pairs out by their single columns, which hardly repeat", async () => {
      expect.hasAssertions();

      const statements: string[] = [];
      const columns = ["a", "b", "c", "d"];
      const tested = await runTest(
        [
          ...columns.map((column) => [column]),
          ...columns.flatMap((column, index) =>
            columns.slice(index + 1).map((other) => [column, other]),
          ),
        ].map((determinant) =>
          dependency(
            "sparse_large",
            determinant,
            columns.filter((column) => !determinant.includes(column)),
          ),
        ),
        {},
        (query) => async (sql, parameters) => {
          statements.push(sql);
          return query(sql, parameters);
        },
      );

      expect(tested).toStrictEqual({ findings: [], refuted: [], skipped: [] });
      // One count per column, and no grouping of the whole table by a pair.
      expect(
        statements.filter(
          (sql) => sql.includes("GROUP BY") && !sql.includes("TABLESAMPLE"),
        ),
      ).toHaveLength(4);
    });

    it("finds a pair that repeats only where the other column is filled", async () => {
      expect.hasAssertions();

      // `a` has 1.2 rows per value, yet 200 where `b` is filled.
      const tested = await runTest([
        dependency("filled_pairs", ["a"], ["both_parts"]),
        dependency("filled_pairs", ["b"], ["both_parts"]),
        dependency("filled_pairs", ["a", "b"], ["both_parts"]),
      ]);

      expect(summarize(tested)).toStrictEqual(["a+b -> both_parts observed"]);
      expect(tested.findings[0]).toMatchObject({ rows: 20_000, support: 20 });
    });

    it("lists a determinant that a large table's sample hardly repeats", async () => {
      expect.hasAssertions();

      await expect(
        runTest([dependency("large", ["zip"], ["city"])], {
          maximumRows: 2000,
        }),
      ).resolves.toStrictEqual({
        findings: [],
        refuted: [],
        skipped: [
          {
            columns: ["zip"],
            reason: "too few repeated values in the sample",
            table: "fixture.large",
          },
        ],
      });
    });

    it("lists once the determinants a sample repeats too little", async () => {
      expect.hasAssertions();

      const tested = await runTest(
        [
          dependency("scattered", ["zip"], ["city", "house"]),
          dependency("scattered", ["street"], ["city", "district"]),
          dependency("scattered", ["street", "house"], ["city"]),
        ],
        { maximumRows: 4000 },
      );

      expect(summarize(tested)).toStrictEqual(["street -> district sampled"]);
      expect(tested.skipped).toStrictEqual([
        {
          columns: ["house", "street", "zip"],
          reason: "too few repeated values in the sample",
          table: "fixture.scattered",
        },
      ]);
    });

    it.each([
      ["tiny", 100, "a sample of it held no rows"],
      ["void", 1_000_000, "it holds no rows"],
    ])(
      "skips %s, read up to %d rows: %s",
      async (table, maximumRows, reason) => {
        expect.hasAssertions();

        await expect(
          runTest([dependency(table, ["zip"], ["city"])], { maximumRows }),
        ).resolves.toStrictEqual({
          findings: [],
          refuted: [],
          skipped: [{ reason, table: `fixture.${table}` }],
        });
      },
    );
  });

  describe("independent lists", () => {
    it("reports every pairing, counting the cells two lists would save", async () => {
      expect.hasAssertions();

      const candidate = lists("crossed", ["teacher"], ["course"], ["book"]);

      // Three teachers have 3 courses and 4 books in 12 rows: 9 and 8 cells too many each.
      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [
          {
            candidate,
            grade: "observed",
            redundantCells: 51,
            rows: 37,
            support: 9.25,
          },
        ],
        refuted: [],
        skipped: [],
      });
    });

    it.each([
      ["crossed_missing", "contradicts them", true],
      ["crossed_never", "leaves them undecided", false],
    ])("reports nothing for %s, which %s", async (table, _, isRefuted) => {
      expect.hasAssertions();

      const candidate = lists(table, ["teacher"], ["course"], ["book"]);

      await expect(runTest([candidate])).resolves.toStrictEqual({
        findings: [],
        refuted: isRefuted ? refute(candidate) : [],
        skipped: [],
      });
    });

    it("counts cells of lists several columns wide", async () => {
      expect.hasAssertions();

      // Each of 6 a has (b, c, d) of 1 and all 4 pairs, or 2 and the 2 equal ones.
      const whole = lists("crossed_wide", ["b"], ["a"], ["c", "d"]);
      const { findings } = await runTest([
        whole,
        lists("crossed_wide", ["b"], ["c"], ["a", "d"]),
        lists("crossed_wide", ["b", "c"], ["a"], ["d"]),
      ]);

      // b 1: 24 rows of 6 and 4 save 18 + 20 * 2; b 2: 12 of 6 and 2 save 6 + 10 * 2.
      expect(findings).toStrictEqual([
        {
          candidate: whole,
          grade: "observed",
          redundantCells: 84,
          rows: 36,
          support: 18,
        },
      ]);
    });

    it.each([
      ["crossed_once", "one teacher of 60 with every pairing"],
      ["crossed_twice", "two teachers with two of each"],
      ["crossed_few", "three teachers of 60 with every pairing"],
    ])("leaves %s undecided, for %s", async (table) => {
      expect.hasAssertions();

      const candidate = lists(table, ["teacher"], ["course"], ["book"]);

      await expect(
        runTest([candidate], { minimumSupport: 1 }),
      ).resolves.toStrictEqual({ findings: [], refuted: [], skipped: [] });
    });

    it("lets an undecided pairing hide no surer one", async () => {
      expect.hasAssertions();

      const undecided = lists("crossed_constant", ["b"], ["a"], ["c", "d"]);
      const observed = lists("crossed_constant", ["b", "c"], ["a"], ["d"]);
      const { findings } = await runTest([undecided, observed]);

      expect(
        findings.map(({ candidate, grade }) => [candidate, grade]),
      ).toStrictEqual([[observed, "observed"]]);
    });

    it("does not judge pairings from a sample", async () => {
      expect.hasAssertions();

      const tested = await runTest(
        [
          lists("large", ["zip"], ["city"], ["noise"]),
          lists("large", ["city"], ["zip"], ["noise"]),
        ],
        { maximumRows: 30_000 },
      );

      expect(tested).toStrictEqual({
        findings: [],
        refuted: [],
        skipped: [
          {
            columns: ["city", "noise", "zip"],
            reason:
              "independent lists, since a sample leaves out pairings of a table over 30000 rows",
            table: "fixture.large",
          },
        ],
      });
    });
  });

  describe("what cannot be tested", () => {
    it("skips json and point columns and tests the others", async () => {
      expect.hasAssertions();

      const tested = await runTest([
        dependency("mixed_types", ["zip"], ["city", "payload", "place"]),
        dependency("mixed_types", ["place"], ["city"]),
      ]);

      expect(summarize(tested)).toStrictEqual(["zip -> city observed"]);
      expect(tested.skipped).toStrictEqual([
        {
          columns: ["payload", "place"],
          reason: "a type that Postgres cannot compare",
          table: "fixture.mixed_types",
        },
      ]);
    });

    it("skips a table whose query is canceled, keeping what it found", async () => {
      expect.hasAssertions();

      const tested = await runTest(
        [
          dependency("combined", ["a"], ["a_only"]),
          dependency("combined", ["b"], ["a_only"]),
          dependency("exact", ["zip"], ["city"]),
        ],
        {},
        (query) => async (sql, parameters) => {
          // The second determinant waits instead, past a timeout of its own.
          if (sql.includes('"b" IS NOT NULL')) {
            await query("SET LOCAL statement_timeout = '50ms'");
            return query("SELECT pg_sleep(10)");
          }
          return query(sql, parameters);
        },
      );

      expect(summarize(tested)).toStrictEqual([
        "a -> a_only observed",
        "zip -> city observed",
      ]);
      expect(tested.skipped).toStrictEqual([
        {
          reason: "a query was canceled, for example by the statement timeout",
          table: "fixture.combined",
        },
      ]);
    });

    it("lists in one entry what a table's time leaves untested", async () => {
      expect.hasAssertions();

      const tested = await runTest(
        [
          dependency("combined", ["a"], ["a_only"]),
          dependency("combined", ["b"], ["a_only"]),
          dependency("combined", ["b", "noise"], ["a_only"]),
          lists("combined", ["both_parts"], ["a"], ["b"]),
        ],
        {},
        (query) => {
          const timed = Object.assign<PostgresQuery, { end: number }>(
            async (sql, parameters) => {
              // The time is up as the first determinant is done.
              if (sql.includes("AS spread")) timed.end = 0;
              return query(sql, parameters);
            },
            { end: Date.now() + 120_000 },
          );
          return timed;
        },
      );

      expect(summarize(tested)).toStrictEqual(["a -> a_only observed"]);
      expect(tested.skipped).toStrictEqual([
        {
          columns: ["a", "b", "both_parts", "noise"],
          reason: "some of its tests, since a table gets 2 minutes",
          table: "fixture.combined",
        },
      ]);
    });

    it("leaves the whole table untested when the time is up before the first determinant", async () => {
      expect.hasAssertions();

      const tested = await runTest(
        [dependency("combined", ["a"], ["a_only"])],
        {},
        (query) => Object.assign(query, { end: 0 }),
      );

      expect(tested).toStrictEqual({
        findings: [],
        refuted: [],
        skipped: [
          {
            reason: "some of its tests, since a table gets 2 minutes",
            table: "fixture.combined",
          },
        ],
      });
    });

    it("still lists what a sample could not judge before a canceled query", async () => {
      expect.hasAssertions();

      const { skipped } = await runTest(
        [
          dependency("scattered", ["zip"], ["city"]),
          dependency("scattered", ["street"], ["district"]),
        ],
        { maximumRows: 4000 },
        (query) => async (sql, parameters) => {
          if (sql.includes('"street" IS NOT NULL')) {
            await query("SET LOCAL statement_timeout = '50ms'");
            return query("SELECT pg_sleep(10)");
          }
          return query(sql, parameters);
        },
      );

      expect(skipped).toStrictEqual([
        {
          reason: "a query was canceled, for example by the statement timeout",
          table: "fixture.scattered",
        },
        {
          columns: ["zip"],
          reason: "too few repeated values in the sample",
          table: "fixture.scattered",
        },
      ]);
    });

    it("lists a table that another session dropped", async () => {
      expect.hasAssertions();

      await expect(
        runTest([dependency("absent", ["zip"], ["city"])]),
      ).resolves.toStrictEqual({
        findings: [],
        refuted: [],
        skipped: [
          {
            reason: "it changed while the run was going on",
            table: "fixture.absent",
          },
        ],
      });
    });

    it("rethrows any other error", async () => {
      expect.hasAssertions();

      await expect(
        runTest([dependency("absent", ["zip"], ["city"])], {}, () =>
          vi
            .fn<PostgresQuery>()
            .mockRejectedValue(new Error("connection lost")),
        ),
      ).rejects.toThrow("connection lost");
    });

    it("leaves other kinds of candidate alone", async () => {
      expect.hasAssertions();

      await expect(
        runTest([
          {
            columns: ["tags"],
            kind: "repeated-group",
            table: "fixture.absent",
          },
        ]),
      ).resolves.toStrictEqual({ findings: [], refuted: [], skipped: [] });
    });
  });
});
