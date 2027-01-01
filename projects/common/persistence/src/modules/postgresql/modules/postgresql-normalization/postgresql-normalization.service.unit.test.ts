import { createMock } from "@golevelup/ts-vitest";
import { afterEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationDeploymentService } from "./modules/postgresql-normalization-candidates/modules/postgresql-normalization-deployment/postgresql-normalization-deployment.service";
import { PostgresqlNormalizationCandidatesService } from "./modules/postgresql-normalization-candidates/postgresql-normalization-candidates.service";
import { PostgresqlNormalizationCatalogService } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";
import { PostgresqlNormalizationDependenciesService } from "./modules/postgresql-normalization-dependencies/postgresql-normalization-dependencies.service";
import { PostgresqlNormalizationExamplesService } from "./modules/postgresql-normalization-examples/postgresql-normalization-examples.service";
import { PostgresqlNormalizationLinksService } from "./modules/postgresql-normalization-links/postgresql-normalization-links.service";
import {
  POSTGRES_NORMALIZATION_LATE_REASON,
  PostgresNormalizationUntestedError,
} from "./modules/postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationQueryService } from "./modules/postgresql-normalization-query/postgresql-normalization-query.service";
import { PostgresqlNormalizationReportService } from "./modules/postgresql-normalization-report/postgresql-normalization-report.service";
import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

import type { PostgresNormalizationSources } from "./modules/postgresql-normalization-sources/postgresql-normalization-sources.types";
import type {
  PostgresNormalizationAnalysis,
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationOptions,
  PostgresNormalizationScope,
} from "./postgresql-normalization.types";
import type { DataSource, QueryRunner } from "typeorm";

const OPTIONS: PostgresNormalizationOptions = {
  examples: false,
  maximumRows: 10,
  minimumSupport: 2,
  schemaOnly: false,
};

const MOCKS = [
  PostgresqlNormalizationCandidatesService,
  PostgresqlNormalizationCatalogService,
  PostgresqlNormalizationDependenciesService,
  PostgresqlNormalizationDeploymentService,
  PostgresqlNormalizationExamplesService,
  PostgresqlNormalizationLinksService,
  PostgresqlNormalizationQueryService,
  PostgresqlNormalizationReportService,
];

const table = (
  name: string,
): PostgresNormalizationCatalog["tables"][number] => ({
  columns: [],
  estimatedRows: 0,
  foreignKeys: [],
  name,
  uniqueKeys: [],
});

describe(PostgresqlNormalizationService, () => {
  /** A service whose database holds `tables`, and the runner it queries. */
  const build = async (
    tables: readonly string[],
  ): Promise<{
    module: Awaited<
      ReturnType<typeof buildTestingModule<PostgresqlNormalizationService>>
    >["module"];
    runner: QueryRunner;
    service: PostgresqlNormalizationService;
    sources: PostgresNormalizationSources;
  }> => {
    const { instance, module } = await buildTestingModule(
      PostgresqlNormalizationService,
      {
        mocks: MOCKS,
      },
    );
    vi.mocked(
      module.get(PostgresqlNormalizationCatalogService),
    ).read.mockResolvedValue({
      skipped: [],
      tables: tables.map((name) => table(name)),
    });
    vi.mocked(
      module.get(PostgresqlNormalizationCandidatesService),
    ).list.mockReturnValue({
      candidates: [],
      skipped: [],
    });
    for (const tester of [
      module.get(PostgresqlNormalizationDependenciesService),
      module.get(PostgresqlNormalizationLinksService),
    ]) {
      vi.mocked(tester).test.mockResolvedValue({
        findings: [],
        refuted: [],
        skipped: [],
      });
    }
    const runner = createMock<QueryRunner>();
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
    });

    return {
      module,
      runner,
      service: instance,
      sources: {
        close: vi.fn<() => Promise<void>>(),
        maskError: vi.fn<(error: unknown) => Error>(),
        rows: dataSource,
        schema: dataSource,
      },
    };
  };

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationService,
      { mocks: MOCKS },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationService);
  });

  it("sets its limits before reading, then rolls back and lets go", async () => {
    const { runner, service, sources } = await build([]);

    await service.analyze(sources, { ...OPTIONS, schemaOnly: true });

    expect(
      vi.mocked(runner.query).mock.calls.map(([sql]) => sql),
    ).toStrictEqual([
      "BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY",
      "SET LOCAL statement_timeout = '60s'",
      "SET LOCAL lock_timeout = '5s'",
      "SET LOCAL max_parallel_workers_per_gather = 0",
      "ROLLBACK",
    ]);
    expect(runner.release).toHaveBeenCalledTimes(1);
  });

  it("reads the catalog where the schema is, and rows where they are", async () => {
    captureOutput();
    const { module, runner, service, sources } = await build(["sample.a"]);
    const rowRunner = createMock<QueryRunner>();
    vi.mocked(rowRunner.query).mockResolvedValue([]);
    vi.mocked(runner.query).mockResolvedValue([]);
    vi.mocked(
      module.get(PostgresqlNormalizationCatalogService),
    ).read.mockImplementation(async (query) => {
      await query("catalog");
      return { skipped: [], tables: [table("sample.a")] };
    });
    const scope: PostgresNormalizationScope = {
      candidates: [],
      catalog: { skipped: [], tables: [table("sample.a")] },
      skipped: [],
    };
    vi.mocked(
      module.get(PostgresqlNormalizationDeploymentService),
    ).split.mockReturnValue({
      tested: scope,
      untested: { ...scope, catalog: { skipped: [], tables: [] } },
    });
    const queries = vi.mocked(module.get(PostgresqlNormalizationQueryService));
    queries.countTable.mockImplementation(async (query) => {
      await query("count");
      return 1;
    });
    queries.requireRows.mockImplementation(async (query) => {
      await query("recount");
    });
    for (const [name, tester] of [
      ["dependencies", module.get(PostgresqlNormalizationDependenciesService)],
      ["links", module.get(PostgresqlNormalizationLinksService)],
    ] as const) {
      vi.mocked(tester).test.mockImplementation(async (query) => {
        await query(name);
        return { findings: [], refuted: [], skipped: [] };
      });
    }
    vi.mocked(
      module.get(PostgresqlNormalizationExamplesService),
    ).read.mockImplementation(async (query) => {
      await query("examples");
      return [];
    });

    await service.analyze(
      {
        ...sources,
        rows: createMock<DataSource>({ createQueryRunner: () => rowRunner }),
      },
      { ...OPTIONS, examples: true },
    );

    const [schemaSql, rowsSql] = [runner, rowRunner].map(({ query }) =>
      vi.mocked(query).mock.calls.map(([sql]) => sql),
    );

    expect(schemaSql?.slice(4)).toStrictEqual(["catalog", "ROLLBACK"]);
    expect(rowsSql?.slice(0, 4)).toStrictEqual(schemaSql?.slice(0, 4));
    expect(rowsSql?.slice(4)).toStrictEqual([
      "catalog",
      "count",
      "links",
      "dependencies",
      "recount",
      "examples",
      "ROLLBACK",
    ]);
  });

  it("tests what the rows' database has, and lists of the rest what the schema hints at", async () => {
    captureOutput();
    const { module, service, sources } = await build(["sample.a", "sample.b"]);
    const zip = (name: string): PostgresNormalizationCandidate => ({
      breaks: "3NF/BCNF",
      dependents: ["city"],
      determinant: ["zip"],
      kind: "dependency",
      table: name,
    });
    const label = (name: string): PostgresNormalizationCandidate => ({
      column: "label",
      foreignKey: {
        columns: ["note_id"],
        referencedColumns: ["id"],
        referencedTable: "sample.notes",
      },
      kind: "copied-parent-column",
      table: name,
    });
    const derived = (name: string): PostgresNormalizationCandidate => ({
      column: "area",
      kind: "derived-column",
      maintained: true,
      table: name,
    });
    const deployed = { skipped: [], tables: [table("sample.a")] };
    vi.mocked(module.get(PostgresqlNormalizationCatalogService))
      .read.mockResolvedValueOnce({
        skipped: [],
        tables: [table("sample.a"), table("sample.b")],
      })
      .mockResolvedValueOnce(deployed);
    const entry = { reason: "not there", table: "sample.b" };
    const { split } = vi.mocked(
      module.get(PostgresqlNormalizationDeploymentService),
    );
    split.mockReturnValue({
      tested: {
        candidates: [zip("sample.a"), label("sample.a"), derived("sample.a")],
        catalog: deployed,
        skipped: [],
      },
      untested: {
        candidates: [zip("sample.b"), label("sample.b"), derived("sample.b")],
        catalog: { skipped: [], tables: [table("sample.b")] },
        skipped: [entry],
      },
    });
    const queries = vi.mocked(module.get(PostgresqlNormalizationQueryService));
    queries.countTable.mockResolvedValue(3);

    await service.analyze(
      {
        ...sources,
        rows: createMock<DataSource>({
          createQueryRunner: () => createMock<QueryRunner>(),
        }),
      },
      { ...OPTIONS, schemas: ["sample"] },
    );

    expect(
      vi.mocked(module.get(PostgresqlNormalizationCatalogService)).read.mock
        .lastCall?.[1],
    ).toMatchObject({ schemas: ["sample"] });
    expect(split.mock.lastCall?.[1]).toBe(deployed);
    expect(queries.countTable).toHaveBeenCalledTimes(1);

    const [counted, tested] =
      vi.mocked(module.get(PostgresqlNormalizationReportService)).build.mock
        .lastCall ?? [];

    expect(counted?.tables).toStrictEqual([
      { ...table("sample.a"), estimatedRows: 3 },
      table("sample.b"),
    ]);
    expect(tested).toMatchObject({
      findings: [
        { candidate: derived("sample.a"), grade: "declared" },
        { candidate: label("sample.b"), grade: "suspected" },
        { candidate: derived("sample.b"), grade: "declared" },
      ],
      skipped: [entry],
    });
  });

  it("matches nothing when the schema's own database has the rows", async () => {
    captureOutput();
    const { module, service, sources } = await build(["sample.a"]);

    await service.analyze(sources, OPTIONS);

    expect(
      vi.mocked(module.get(PostgresqlNormalizationCatalogService)).read,
    ).toHaveBeenCalledTimes(1);
    expect(
      vi.mocked(module.get(PostgresqlNormalizationDeploymentService)).split,
    ).not.toHaveBeenCalled();
  });

  it("treats sources without rows as a run on the schema alone", async () => {
    const { module, service, sources } = await build(["sample.a"]);
    const { rows: _rows, ...schemaSources } = sources;

    await service.analyze(schemaSources, OPTIONS);

    expect(
      vi.mocked(module.get(PostgresqlNormalizationQueryService)).countTable,
    ).not.toHaveBeenCalled();
    expect(
      vi.mocked(module.get(PostgresqlNormalizationReportService)).build.mock
        .lastCall?.[2],
    ).toMatchObject({ schemaOnly: true, undecided: [] });
  });

  it.each([
    [["app.public", "public.comments"], "public.post"],
    [["app.public"], "public.post"],
    [["app.public"], "app"],
  ])("finds among %j no table %s", async (tables, chosen) => {
    expect.hasAssertions();

    const { service, sources } = await build(tables);

    await expect(
      service.analyze(sources, {
        ...OPTIONS,
        schemaOnly: true,
        tables: [chosen],
      }),
    ).rejects.toThrow(`--table names no table that was read: ${chosen}`);
  });

  it.each([
    [["app.public", "public.comments"], "public.comments", "public.comments"],
    [["app.comments", "app.public"], "public", "app.public"],
  ])("finds among %j, for %s, %s", async (tables, chosen, found) => {
    const { module, service, sources } = await build(tables);

    await service.analyze(sources, {
      ...OPTIONS,
      schemaOnly: true,
      tables: [chosen],
    });

    expect(
      vi.mocked(module.get(PostgresqlNormalizationReportService)).build.mock
        .lastCall?.[0].tables,
    ).toStrictEqual([table(found)]);
  });

  it("passes on what ended the run, even when the rollback fails too", async () => {
    expect.hasAssertions();

    captureOutput();
    const { module, runner, service, sources } = await build(["sample.a"]);
    vi.mocked(
      module.get(PostgresqlNormalizationQueryService),
    ).countTable.mockRejectedValue(new Error("connection lost"));
    vi.mocked(runner.query).mockImplementation(async (sql) => {
      await Promise.resolve();
      if (sql === "ROLLBACK") throw new Error("not connected");
    });

    await expect(service.analyze(sources, OPTIONS)).rejects.toThrow(
      "connection lost",
    );
    // Once for the schema, and once for the rows.
    expect(runner.release).toHaveBeenCalledTimes(2);
  });

  it("gives each table 2 minutes, and lists once what they left untested", async () => {
    captureOutput();
    const { module, service, sources } = await build(["sample.a", "sample.b"]);
    vi.useFakeTimers({ toFake: ["Date"] });
    const start = Date.now();
    const queries = vi.mocked(module.get(PostgresqlNormalizationQueryService));
    queries.countTable.mockResolvedValue(1);
    const reason = "some of its tests, since a table gets 2 minutes";
    const other = { columns: ["z"], reason: "other", table: "sample.a" };
    const dependencies = vi.mocked(
      module.get(PostgresqlNormalizationDependenciesService),
    );
    const links = vi.mocked(module.get(PostgresqlNormalizationLinksService));
    dependencies.test.mockImplementationOnce(async () => {
      await Promise.resolve();
      vi.setSystemTime(start + 5000);
      return {
        findings: [],
        refuted: [],
        skipped: [{ columns: ["a10", "a2"], reason, table: "sample.a" }, other],
      };
    });
    links.test.mockResolvedValueOnce({
      findings: [],
      refuted: [],
      skipped: [{ columns: ["a1", "a2"], reason, table: "sample.a" }],
    });

    await service.analyze(sources, OPTIONS);

    const ends = [
      ...dependencies.test.mock.calls,
      ...links.test.mock.calls,
    ].map(([query]) => query.end);

    expect(ends.toSorted()).toStrictEqual([
      start + 120_000,
      start + 120_000,
      start + 125_000,
      start + 125_000,
    ]);
    // The check that a table still has its rows comes on top.
    expect(
      queries.requireRows.mock.calls.map(([query]) => "end" in query),
    ).toStrictEqual([false, false]);
    expect(
      vi.mocked(module.get(PostgresqlNormalizationReportService)).build.mock
        .lastCall?.[1].skipped,
    ).toStrictEqual([
      other,
      { columns: ["a1", "a2", "a10"], reason, table: "sample.a" },
    ]);
  });

  it("keeps a table whose time left every dependency untested as a whole", async () => {
    captureOutput();
    const { module, service, sources } = await build(["sample.a"]);
    vi.mocked(
      module.get(PostgresqlNormalizationQueryService),
    ).countTable.mockResolvedValue(1);
    const reason = "some of its tests, since a table gets 2 minutes";
    const table = "sample.a";
    vi.mocked(
      module.get(PostgresqlNormalizationLinksService),
    ).test.mockResolvedValueOnce({
      findings: [],
      refuted: [],
      skipped: [{ columns: ["a1"], reason, table }],
    });
    vi.mocked(
      module.get(PostgresqlNormalizationDependenciesService),
    ).test.mockResolvedValueOnce({
      findings: [],
      refuted: [],
      skipped: [{ reason, table }],
    });

    await service.analyze(sources, OPTIONS);

    expect(
      vi.mocked(module.get(PostgresqlNormalizationReportService)).build.mock
        .lastCall?.[1].skipped,
    ).toStrictEqual([{ reason, table }]);
  });

  it("decides nothing of a table whose time ended after an undecided column", async () => {
    captureOutput();
    const { module, service, sources } = await build(["sample.a", "sample.b"]);
    vi.mocked(
      module.get(PostgresqlNormalizationQueryService),
    ).countTable.mockResolvedValue(1);
    const zip = (name: string): PostgresNormalizationCandidate => ({
      breaks: "3NF/BCNF",
      dependents: ["city"],
      determinant: ["zip"],
      kind: "dependency",
      table: name,
    });
    vi.mocked(
      module.get(PostgresqlNormalizationCandidatesService),
    ).list.mockReturnValue({
      candidates: [zip("sample.a"), zip("sample.b")],
      skipped: [],
    });
    vi.mocked(
      module.get(PostgresqlNormalizationDependenciesService),
    ).test.mockImplementation(async (_, [candidate]) => {
      await Promise.resolve();
      const name = candidate?.table ?? "";

      return {
        findings: [],
        refuted:
          name === "sample.b" ? [{ candidate: zip(name), sampled: false }] : [],
        skipped: [
          {
            columns: ["city"],
            reason: POSTGRES_NORMALIZATION_LATE_REASON,
            table: name,
          },
        ],
      };
    });

    await service.analyze(sources, OPTIONS);

    expect(
      vi.mocked(module.get(PostgresqlNormalizationReportService)).build.mock
        .lastCall?.[2],
    ).toStrictEqual({ schemaOnly: false, undecided: ["sample.a"] });
  });

  it("passes on what the rows contradict, but not of a table that changed meanwhile", async () => {
    captureOutput();
    const { module, service, sources } = await build(["sample.a", "sample.b"]);
    const queries = vi.mocked(module.get(PostgresqlNormalizationQueryService));
    queries.countTable.mockResolvedValue(1);
    queries.requireRows.mockImplementation(async (_, name) => {
      await Promise.resolve();
      if (name === "sample.b") {
        throw new PostgresNormalizationUntestedError("it changed");
      }
    });
    const refute = (
      name: string,
    ): PostgresNormalizationAnalysis["refuted"][number] => ({
      candidate: { columns: ["a"], kind: "repeated-group", table: name },
      sampled: false,
    });
    vi.mocked(module.get(PostgresqlNormalizationDependenciesService))
      .test.mockResolvedValueOnce({
        findings: [],
        refuted: [refute("sample.a")],
        skipped: [],
      })
      .mockResolvedValueOnce({
        findings: [],
        refuted: [refute("sample.b")],
        skipped: [],
      });

    const { refuted } = await service.analyze(sources, OPTIONS);

    expect(refuted).toStrictEqual([refute("sample.a")]);
  });

  it("says how far it is, but not after every table", async () => {
    const { module, service, sources } = await build([
      "sample.a",
      "sample.b",
      "sample.c",
    ]);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.mocked(
      module.get(PostgresqlNormalizationQueryService),
    ).countTable.mockImplementation(async () => {
      await Promise.resolve();
      vi.setSystemTime(Date.now() + 6000);
      return 1;
    });

    const { stderr, stdout } = captureOutput();
    await service.analyze(sources, OPTIONS);

    expect(stdout()).toBe("");
    expect(stderr()).toBe(
      "🔍 Testing tables: 3\n🔍 Tested 2 of 3 tables (66%) in 0.2 minutes\n",
    );
  });
});
