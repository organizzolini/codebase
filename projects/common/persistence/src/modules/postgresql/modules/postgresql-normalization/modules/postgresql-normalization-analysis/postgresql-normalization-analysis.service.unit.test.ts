import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationDeploymentService } from "../postgresql-normalization-candidates/modules/postgresql-normalization-deployment/postgresql-normalization-deployment.service";
import { PostgresqlNormalizationCandidatesService } from "../postgresql-normalization-candidates/postgresql-normalization-candidates.service";
import { PostgresqlNormalizationSourcesService } from "../postgresql-normalization-sources/postgresql-normalization-sources.service";
import { PostgresqlNormalizationTablesService } from "../postgresql-normalization-tables/postgresql-normalization-tables.service";

import { PostgresqlNormalizationCatalogService } from "./modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";
import { PostgresqlNormalizationAnalysisService } from "./postgresql-normalization-analysis.service";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationScope,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationSources } from "../postgresql-normalization-sources/postgresql-normalization-sources.types";
import type { PostgresNormalizationAnalysis } from "./postgresql-normalization-analysis.types";
import type { DataSource, QueryRunner } from "typeorm";

const MOCKS = [
  PostgresqlNormalizationCandidatesService,
  PostgresqlNormalizationCatalogService,
  PostgresqlNormalizationDeploymentService,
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

const scope = (
  read: PostgresNormalizationCatalog,
  candidates: PostgresNormalizationCandidate[] = [],
): PostgresNormalizationScope => ({ candidates, catalog: read, skipped: [] });

const zip = (name: string): PostgresNormalizationCandidate => ({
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
  let deployments: ReturnType<
    typeof vi.mocked<PostgresqlNormalizationDeploymentService>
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
  ): Promise<PostgresNormalizationAnalysis> => {
    sources.read.mockImplementation(async (_plan, read) => read(given));
    const plan = { seedCommand: "load" };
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
    deployments = vi.mocked(
      module.get(PostgresqlNormalizationDeploymentService),
    );
    sources = vi.mocked(module.get(PostgresqlNormalizationSourcesService));
    tables = vi.mocked(module.get(PostgresqlNormalizationTablesService));
    candidates.list.mockReturnValue({ candidates: [], skipped: [] });
    catalogs.read.mockResolvedValue(catalog(table("sample.a")));
    deployments.split.mockImplementation((given) => ({
      tested: given,
      untested: scope(catalog()),
    }));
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
      project: "sample",
      rows: rows.dataSource,
      schemas: [schema.dataSource],
    });

    expect(schema.sql()).toStrictEqual([...limits, "catalog", "ROLLBACK"]);
    expect(rows.sql()).toStrictEqual([
      ...limits,
      "catalog",
      "test",
      "ROLLBACK",
    ]);
    expect(schema.runner.release).toHaveBeenCalledTimes(1);
    expect(rows.runner.release).toHaveBeenCalledTimes(1);
    expect(catalogs.read.mock.calls.map(([, names]) => names)).toStrictEqual([
      ["sample"],
      ["sample"],
    ]);
    expect(tables.test.mock.lastCall?.[2]).toBe(1_000_000);
  });

  it("reads every schema of a database that is no project's", async () => {
    const { dataSource } = createDatabase();

    await analyze({ rows: dataSource, schemas: [dataSource] });

    expect(catalogs.read.mock.lastCall?.[1]).toBeUndefined();
    expect(tables.test.mock.lastCall?.[2]).toBe(1_000_000);
  });

  it("tests what the rows' database has, and lists of the rest what the schema hints at", async () => {
    const deployed = catalog(table("sample.a"));
    const entry = { reason: "not there", table: "sample.b" };
    catalogs.read
      .mockResolvedValueOnce(catalog(table("sample.a"), table("sample.b")))
      .mockResolvedValueOnce(deployed);
    const tested = scope(deployed, [
      zip("sample.a"),
      label("sample.a"),
      derived("sample.a"),
    ]);
    deployments.split.mockReturnValue({
      tested,
      untested: {
        ...scope(catalog(table("sample.b")), [
          zip("sample.b"),
          label("sample.b"),
          derived("sample.b", false),
        ]),
        skipped: [entry],
      },
    });
    const counted = { ...table("sample.a"), estimatedRows: 3 };
    const refuted = new Map([["sample.a", new Set(["dependency" as const])]]);
    const finding = { candidate: zip("sample.a"), grade: "observed" as const };
    tables.test.mockResolvedValue({
      counted: catalog(counted),
      findings: [finding],
      refuted,
      skipped: [],
    });

    const found = await analyze({
      project: "sample",
      rows: createDatabase().dataSource,
      schemas: [createDatabase().dataSource],
    });

    expect(deployments.split.mock.lastCall?.[1]).toBe(deployed);
    expect(tables.test.mock.lastCall?.[1]).toBe(tested);
    expect(found.outcomes).toStrictEqual([
      {
        candidates: tested.candidates,
        counted: catalog(counted, table("sample.b")),
        findings: [
          { candidate: derived("sample.a"), grade: "declared" },
          { candidate: label("sample.b"), grade: "suspected" },
          { candidate: derived("sample.b", false), grade: "suspected" },
          finding,
        ],
        refuted,
        schemaOnly: false,
        skipped: [entry],
      },
    ]);
  });

  it("lists what the schema hints at when there are no rows", async () => {
    candidates.list.mockReturnValue({
      candidates: [zip("sample.a"), label("sample.a")],
      skipped: [],
    });

    const found = await analyze({
      schemas: [createDatabase().dataSource],
    });

    expect(tables.test).not.toHaveBeenCalled();
    expect(found.outcomes).toMatchObject([
      {
        findings: [{ candidate: label("sample.a"), grade: "suspected" }],
        schemaOnly: true,
      },
    ]);
  });

  it("reports of several schemas only the tables that differ, in any way but their rows", async () => {
    const [same, changed] = ["sample.same", "sample.changed"];
    catalogs.read
      .mockResolvedValueOnce(
        catalog(table(same, ["id"]), table(changed, ["id"])),
      )
      .mockResolvedValueOnce({
        skipped: [{ reason: "no SELECT", table: "sample.locked" }],
        tables: [
          { ...table(same, ["id"]), estimatedRows: 9 },
          table(changed, ["id", "zip"]),
        ],
      });
    candidates.list.mockReturnValue({
      candidates: [zip(same), zip(changed)],
      skipped: [{ reason: "too wide", table: same }],
    });
    const { dataSource } = createDatabase();

    const found = await analyze({
      rows: createDatabase().dataSource,
      schemas: [dataSource, dataSource],
    });

    expect(found.outcomes).toHaveLength(2);
    expect(tables.test.mock.calls.map(([, tested]) => tested)).toStrictEqual([
      {
        candidates: [zip(changed)],
        catalog: catalog(table(changed, ["id"])),
        skipped: [],
      },
      {
        candidates: [zip(changed)],
        catalog: {
          skipped: [{ reason: "no SELECT", table: "sample.locked" }],
          tables: [table(changed, ["id", "zip"])],
        },
        skipped: [],
      },
    ]);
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
      analyze({ rows: dataSource, schemas: [dataSource] }),
    ).rejects.toThrow("connection lost");
    // Once for the schema, and once for the rows.
    expect(runner.release).toHaveBeenCalledTimes(2);
  });
});
