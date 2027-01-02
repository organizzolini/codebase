import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationDependenciesService } from "./modules/postgresql-normalization-dependencies/postgresql-normalization-dependencies.service";
import { PostgresqlNormalizationJoinsService } from "./modules/postgresql-normalization-joins/postgresql-normalization-joins.service";
import { PostgresqlNormalizationLinksService } from "./modules/postgresql-normalization-links/postgresql-normalization-links.service";
import {
  POSTGRES_NORMALIZATION_LATE_REASON,
  PostgresNormalizationUntestedError,
} from "./modules/postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "./modules/postgresql-normalization-query/postgresql-normalization-query.service";
import { PostgresqlNormalizationTablesService } from "./postgresql-normalization-tables.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationTable,
  PostgresNormalizationTested,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationTableTest } from "./postgresql-normalization-tables.types";

const MOCKS = [
  PostgresqlNormalizationDependenciesService,
  PostgresqlNormalizationJoinsService,
  PostgresqlNormalizationLinksService,
  PostgresqlNormalizationQueryService,
];

const SOURCE = {
  parameters: [],
  rows: 1,
  sampled: false,
  sql: "",
  tableRows: 1,
};

const table = (name: string): PostgresNormalizationTable => ({
  columns: [],
  estimatedRows: 0,
  foreignKeys: [],
  name,
  uniqueKeys: [],
});

const group = (name: string): PostgresNormalizationCandidate => ({
  columns: ["a"],
  kind: "repeated-group",
  table: name,
});

describe(PostgresqlNormalizationTablesService, () => {
  const query = vi.fn<PostgresQuery>();
  let dependencies: ReturnType<
    typeof vi.mocked<PostgresqlNormalizationDependenciesService>
  >;
  let links: ReturnType<typeof vi.mocked<PostgresqlNormalizationLinksService>>;
  let output: ReturnType<typeof captureOutput>;
  let queries: ReturnType<
    typeof vi.mocked<PostgresqlNormalizationQueryService>
  >;
  let service: PostgresqlNormalizationTablesService;

  /** Tests one candidate of each table. */
  const run = async (
    ...names: string[]
  ): Promise<PostgresNormalizationTested> =>
    service.test(
      query,
      {
        candidates: names.map((name) => group(name)),
        catalog: { skipped: [], tables: names.map((name) => table(name)) },
        skipped: [],
      },
      10,
    );

  /** An entry of columns, or the whole table, out of time. */
  const skipLate =
    (columns?: string[]) =>
    async ({
      skipped,
      table: name,
    }: PostgresNormalizationTableTest): Promise<void> => {
      await Promise.resolve();

      skipped.push({
        ...(columns ? { columns } : {}),
        reason: POSTGRES_NORMALIZATION_LATE_REASON,
        table: name,
      });
    };

  beforeEach(async () => {
    const { instance, module } = await buildTestingModule(
      PostgresqlNormalizationTablesService,
      {
        mocks: MOCKS,
      },
    );
    service = instance;
    dependencies = vi.mocked(
      module.get(PostgresqlNormalizationDependenciesService),
    );
    links = vi.mocked(module.get(PostgresqlNormalizationLinksService));
    queries = vi.mocked(module.get(PostgresqlNormalizationQueryService));
    dependencies.test.mockResolvedValue();
    links.test.mockResolvedValue();
    queries.readSource.mockResolvedValue(SOURCE);
    queries.requireRows.mockResolvedValue();
    queries.sortNames.mockImplementation((names) =>
      [...new Set(names)].toSorted(),
    );
    output = captureOutput();
    vi.useFakeTimers({ toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationTablesService,
      {
        mocks: MOCKS,
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationTablesService);
  });

  it("tests each table's own candidates, and counts its rows", async () => {
    queries.readSource.mockResolvedValueOnce({ ...SOURCE, tableRows: 7 });
    links.test.mockImplementation(async ({ candidates, findings, refuted }) => {
      await Promise.resolve();

      findings.push(
        ...candidates.map((candidate) => ({
          candidate,
          grade: "observed" as const,
        })),
      );
      refuted.add("dependency");
    });

    const tested = await run("sample.a", "sample.b");

    expect(tested).toStrictEqual({
      counted: {
        skipped: [],
        tables: [
          { ...table("sample.a"), estimatedRows: 7 },
          { ...table("sample.b"), estimatedRows: 1 },
        ],
      },
      findings: [
        { candidate: group("sample.a"), grade: "observed" },
        { candidate: group("sample.b"), grade: "observed" },
      ],
      refuted: new Map([
        ["sample.a", new Set(["dependency"])],
        ["sample.b", new Set(["dependency"])],
      ]),
      skipped: [],
    });
  });

  it("gives each table 2 minutes, and the check that it keeps its rows none", async () => {
    const start = Date.now();
    links.test.mockImplementationOnce(async () => {
      await Promise.resolve();

      vi.setSystemTime(start + 5000);
    });

    await run("sample.a", "sample.b");

    expect(
      dependencies.test.mock.calls.map(([{ query: timed }]) => timed.end),
    ).toStrictEqual([start + 120_000, start + 125_000]);
    expect(
      queries.requireRows.mock.calls.map(([timed]) => "end" in timed),
    ).toStrictEqual([false, false]);
  });

  it.each([
    [["b"], { columns: ["a", "b"] }],
    [undefined, {}],
  ])("lists once what its time left untested: %j", async (columns, entry) => {
    const other = { columns: ["z"], reason: "other", table: "sample.a" };
    links.test.mockImplementation(async (test) => {
      await skipLate(["a", "b"])(test);
      test.skipped.push(other);
    });
    dependencies.test.mockImplementation(skipLate(columns));

    const { skipped } = await run("sample.a");

    expect(skipped).toStrictEqual([
      other,
      {
        ...entry,
        reason: POSTGRES_NORMALIZATION_LATE_REASON,
        table: "sample.a",
      },
    ]);
  });

  it.each([
    [false, "it holds no rows"],
    [true, "a sample of it held no rows"],
  ])(
    "only suspects links of a table without rows, sampled: %s",
    async (sampled, reason) => {
      const suspected = {
        candidate: group("sample.a"),
        grade: "suspected" as const,
      };
      queries.readSource.mockResolvedValue({ ...SOURCE, rows: 0, sampled });
      links.suspect.mockReturnValue([suspected]);

      const { findings, skipped } = await run("sample.a");

      expect(findings).toStrictEqual([suspected]);
      expect(skipped).toStrictEqual([{ reason, table: "sample.a" }]);
      expect(links.test).not.toHaveBeenCalled();
      expect(dependencies.test).not.toHaveBeenCalled();
    },
  );

  it("only suspects links of a table that cannot be read, and reads the next", async () => {
    const suspected = {
      candidate: group("sample.a"),
      grade: "suspected" as const,
    };
    links.suspect.mockReturnValue([suspected]);
    queries.readSource.mockRejectedValueOnce(
      new PostgresNormalizationUntestedError("locked"),
    );

    const { counted, findings, skipped } = await run("sample.a", "sample.b");

    expect(findings).toStrictEqual([suspected]);
    expect(skipped).toStrictEqual([{ reason: "locked", table: "sample.a" }]);
    expect(counted.tables).toMatchObject([
      { estimatedRows: 0, name: "sample.a" },
      { estimatedRows: 1, name: "sample.b" },
    ]);
  });

  it("does not trust what contradicted a table that changed meanwhile", async () => {
    links.test.mockImplementation(async ({ refuted }) => {
      await Promise.resolve();

      refuted.add("dependency");
    });
    queries.requireRows.mockRejectedValue(
      new PostgresNormalizationUntestedError("it changed"),
    );

    const { refuted, skipped } = await run("sample.a");

    expect(refuted).toStrictEqual(new Map([["sample.a", new Set()]]));
    expect(skipped).toStrictEqual([
      { reason: "it changed", table: "sample.a" },
    ]);
  });

  it.each(["readSource", "requireRows"] as const)(
    "passes on any other error of %s",
    async (name) => {
      queries[name].mockRejectedValue(new Error("connection lost"));

      await expect(run("sample.a")).rejects.toThrow("connection lost");
    },
  );

  it("says how far it is, but not after every table", async () => {
    queries.readSource.mockImplementation(async () => {
      await Promise.resolve();

      vi.setSystemTime(Date.now() + 6000);
      return SOURCE;
    });

    await run("sample.a", "sample.b", "sample.c");

    expect(output.stdout()).toBe("");
    expect(output.stderr()).toBe(
      "🔍 Testing tables: 3\n🔍 Tested 2 of 3 tables (66%) in 0.2 minutes\n",
    );
  });
});
