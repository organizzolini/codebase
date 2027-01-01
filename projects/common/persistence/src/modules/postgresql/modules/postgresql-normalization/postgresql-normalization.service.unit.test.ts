import { createMock } from "@golevelup/ts-vitest";
import { afterEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationCandidatesService } from "./modules/postgresql-normalization-candidates/postgresql-normalization-candidates.service";
import { PostgresqlNormalizationCatalogService } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";
import { PostgresqlNormalizationDependenciesService } from "./modules/postgresql-normalization-dependencies/postgresql-normalization-dependencies.service";
import { PostgresqlNormalizationExamplesService } from "./modules/postgresql-normalization-examples/postgresql-normalization-examples.service";
import { PostgresqlNormalizationLinksService } from "./modules/postgresql-normalization-links/postgresql-normalization-links.service";
import { PostgresqlNormalizationQueryService } from "./modules/postgresql-normalization-query/postgresql-normalization-query.service";
import { PostgresqlNormalizationReportService } from "./modules/postgresql-normalization-report/postgresql-normalization-report.service";
import { PostgresqlNormalizationService } from "./postgresql-normalization.service";

import type {
  PostgresNormalizationCatalog,
  PostgresNormalizationOptions,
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
    dataSource: DataSource;
    module: Awaited<
      ReturnType<typeof buildTestingModule<PostgresqlNormalizationService>>
    >["module"];
    runner: QueryRunner;
    service: PostgresqlNormalizationService;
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
      vi.mocked(tester).test.mockResolvedValue({ findings: [], skipped: [] });
    }
    const runner = createMock<QueryRunner>();
    const dataSource = createMock<DataSource>({
      createQueryRunner: () => runner,
    });

    return { dataSource, module, runner, service: instance };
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
    const { dataSource, runner, service } = await build([]);

    await service.analyze(dataSource, { ...OPTIONS, schemaOnly: true });

    expect(
      vi.mocked(runner.query).mock.calls.map(([sql]) => sql),
    ).toStrictEqual([
      "BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY",
      "SET LOCAL statement_timeout = '60s'",
      "SET LOCAL lock_timeout = '5s'",
      "ROLLBACK",
    ]);
    expect(runner.release).toHaveBeenCalledTimes(1);
  });

  it.each([
    [["app.public", "public.comments"], "public.post"],
    [["app.public"], "public.post"],
    [["app.public"], "app"],
  ])("finds among %j no table %s", async (tables, chosen) => {
    expect.hasAssertions();

    const { dataSource, service } = await build(tables);

    await expect(
      service.analyze(dataSource, {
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
    const { dataSource, module, service } = await build(tables);

    await service.analyze(dataSource, {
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
    const { dataSource, module, runner, service } = await build(["sample.a"]);
    vi.mocked(
      module.get(PostgresqlNormalizationQueryService),
    ).countTable.mockRejectedValue(new Error("connection lost"));
    vi.mocked(runner.query).mockImplementation(async (sql) => {
      await Promise.resolve();
      if (sql === "ROLLBACK") throw new Error("not connected");
    });

    await expect(service.analyze(dataSource, OPTIONS)).rejects.toThrow(
      "connection lost",
    );
    expect(runner.release).toHaveBeenCalledTimes(1);
  });

  it("says how far it is, but not after every table", async () => {
    const { dataSource, module, service } = await build([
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
    await service.analyze(dataSource, OPTIONS);

    expect(stdout()).toBe("");
    expect(stderr()).toBe(
      "🔍 Testing tables: 3\n🔍 Tested 2 of 3 tables (66%) in 0.2 minutes\n",
    );
  });
});
