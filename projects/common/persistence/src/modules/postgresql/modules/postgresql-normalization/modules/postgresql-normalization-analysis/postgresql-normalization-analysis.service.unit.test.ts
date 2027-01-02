import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationCandidatesService } from "../postgresql-normalization-candidates/postgresql-normalization-candidates.service";
import { PostgresqlNormalizationSourcesService } from "../postgresql-normalization-sources/postgresql-normalization-sources.service";
import { PostgresqlNormalizationTablesService } from "../postgresql-normalization-tables/postgresql-normalization-tables.service";

import { PostgresqlNormalizationCatalogService } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";
import { PostgresqlNormalizationAnalysisService } from "./postgresql-normalization-analysis.service";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationOutcome } from "../postgresql-normalization-report/postgresql-normalization-report.types";
import type { PostgresNormalizationSources } from "../postgresql-normalization-sources/postgresql-normalization-sources.types";
import type { DataSource, QueryRunner } from "typeorm";

const MOCKS = [
  PostgresqlNormalizationCandidatesService,
  PostgresqlNormalizationCatalogService,
  PostgresqlNormalizationSourcesService,
  PostgresqlNormalizationTablesService,
];

const table = (
  name: string,
  columns: string[] = [],
): PostgresNormalizationCatalog["tables"][0] => ({
  columns: columns.map((column) => ({
    generated: false,
    name: column,
    nullable: true,
    type: "text",
  })),
  estimatedRows: 0,
  foreignKeys: [],
  name,
  uniqueKeys: [],
});

const catalog = (
  ...tables: PostgresNormalizationCatalog["tables"]
): PostgresNormalizationCatalog => ({
  skipped: [],
  tables,
});

const zip = (name: string): PostgresNormalizationCandidate => ({
  dependents: ["city"],
  determinant: ["zip"],
  kind: "dependency",
  table: name,
});

const phones = (name: string): PostgresNormalizationCandidate => ({
  columns: ["phone_1", "phone_2"],
  kind: "repeated-group",
  table: name,
});

const derived = (
  name: string,
  maintained = true,
): PostgresNormalizationCandidate => ({
  column: "area",
  kind: "derived-column",
  maintained,
  table: name,
});

/** A database, and the runner that it is queried through. */
const createDatabase = (): {
  dataSource: DataSource;
  runner: QueryRunner;
  sql: () => string[];
} => {
  const runner = createMock<QueryRunner>();
  vi.mocked(runner.query).mockResolvedValue([]);

  return {
    dataSource: createMock<DataSource>({ createQueryRunner: () => runner }),
    runner,
    sql: () =>
      vi.mocked(runner.query).mock.calls.map(([statement]) => statement),
  };
};

describe(PostgresqlNormalizationAnalysisService, () => {
  let candidates: ReturnType<
    typeof vi.mocked<PostgresqlNormalizationCandidatesService>
  >;
  let catalogs: ReturnType<
    typeof vi.mocked<PostgresqlNormalizationCatalogService>
  >;
  let service: PostgresqlNormalizationAnalysisService;
  let sources: ReturnType<
    typeof vi.mocked<PostgresqlNormalizationSourcesService>
  >;
  let tables: ReturnType<
    typeof vi.mocked<PostgresqlNormalizationTablesService>
  >;

  /** Analyzes these databases. */
  const analyze = async (
    given: PostgresNormalizationSources,
  ): Promise<PostgresNormalizationOutcome> => {
    sources.read.mockImplementation(async (_plan, read) => read(given));
    const plan = { sourceUri: "postgresql://user:secret@localhost:1/fixture" };
    const found = await service.analyze(plan);

    expect(sources.read).toHaveBeenLastCalledWith(plan, expect.any(Function));
    return found;
  };

  beforeEach(async () => {
    const { instance, module } = await buildTestingModule(
      PostgresqlNormalizationAnalysisService,
      {
        mocks: MOCKS,
      },
    );
    service = instance;
    candidates = vi.mocked(
      module.get(PostgresqlNormalizationCandidatesService),
    );
    catalogs = vi.mocked(module.get(PostgresqlNormalizationCatalogService));
    sources = vi.mocked(module.get(PostgresqlNormalizationSourcesService));
    tables = vi.mocked(module.get(PostgresqlNormalizationTablesService));
    candidates.list.mockReturnValue({ candidates: [], skipped: [] });
    catalogs.read.mockResolvedValue(catalog(table("sample.a")));
    tables.test.mockImplementation(async (query, { catalog: counted }) => {
      await query("test");
      return { counted, findings: [], refuted: new Map(), skipped: [] };
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationAnalysisService,
      {
        mocks: MOCKS,
      },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationAnalysisService);
  });

  it("reads the schema and the rows where each is, limited, and then rolls back and lets go", async () => {
    const [schema, rows] = [createDatabase(), createDatabase()];
    catalogs.read.mockImplementation(async (query) => {
      await query("catalog");
      return catalog(table("sample.a"));
    });
    const limits = [
      "BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY",
      "SET LOCAL statement_timeout = '60s'",
      "SET LOCAL lock_timeout = '5s'",
      "SET LOCAL max_parallel_workers_per_gather = 0",
    ];

    await analyze({
      rows: rows.dataSource,
      schema: schema.dataSource,
    });

    expect(schema.sql()).toStrictEqual([...limits, "catalog", "ROLLBACK"]);
    expect(rows.sql()).toStrictEqual([...limits, "test", "ROLLBACK"]);
    expect(schema.runner.release).toHaveBeenCalledTimes(1);
    expect(rows.runner.release).toHaveBeenCalledTimes(1);
    expect(catalogs.read.mock.lastCall?.[1]).toBeUndefined();
    expect(tables.test.mock.lastCall?.[2]).toBe(1_000_000);
  });

  it("adds what the schema alone hints at, which no rows can test", async () => {
    const listed = [
      derived("sample.a"),
      derived("sample.a", false),
      phones("sample.a"),
      zip("sample.a"),
    ];
    const [wide, late] = ["too wide", "too late"].map((reason) => ({
      reason,
      table: "sample.a",
    }));
    const counted = { ...table("sample.a"), estimatedRows: 3 };
    const finding = { candidate: zip("sample.a"), grade: "observed" as const };
    const refuted = new Map([["sample.a", new Set(["dependency" as const])]]);
    candidates.list.mockReturnValue({
      candidates: listed,
      skipped: wide ? [wide] : [],
    });
    tables.test.mockResolvedValue({
      counted: catalog(counted),
      findings: [finding],
      refuted,
      skipped: late ? [late] : [],
    });
    const { dataSource } = createDatabase();

    await expect(
      analyze({ rows: dataSource, schema: dataSource }),
    ).resolves.toStrictEqual({
      candidates: listed,
      counted: catalog(counted),
      findings: [
        { candidate: derived("sample.a"), grade: "declared" },
        { candidate: derived("sample.a", false), grade: "suspected" },
        { candidate: phones("sample.a"), grade: "suspected" },
        finding,
      ],
      refuted,
      schemaOnly: false,
      skipped: [wide, late],
    });
  });

  it("passes on what ended the run, even when the rollback fails too", async () => {
    const { dataSource, runner } = createDatabase();
    tables.test.mockRejectedValue(new Error("connection lost"));
    vi.mocked(runner.query).mockImplementation(async (sql) => {
      await Promise.resolve();

      if (sql === "ROLLBACK") throw new Error("not connected");
      return [];
    });

    await expect(
      analyze({ rows: dataSource, schema: dataSource }),
    ).rejects.toThrow("connection lost");
    // Once for the schema, and once for the rows.
    expect(runner.release).toHaveBeenCalledTimes(2);
  });
});
