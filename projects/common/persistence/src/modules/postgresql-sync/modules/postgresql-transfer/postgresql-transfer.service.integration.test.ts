import { DataSource } from "typeorm";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vitest";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
} from "../../../../../testing/fixtures/fixture-persistence";
import { useFixtureDatabasePair } from "../../../../../testing/mocks";
import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlDumpService } from "../../../postgresql-utilities/modules/postgresql-dump/postgresql-dump.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlViewsService } from "../../../postgresql-utilities/modules/postgresql-views/postgresql-views.service";
import { PostgresqlUtilitiesService } from "../../../postgresql-utilities/postgresql-utilities.service";
import {
  postgresDataSourceOptions,
  runMigrationsLocked,
} from "../../../postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import { PostgresqlMergeCatalogService } from "../postgresql-merge/modules/postgresql-merge-catalog/postgresql-merge-catalog.service";
import { PostgresqlMergeLimitsService } from "../postgresql-merge/modules/postgresql-merge-limits/postgresql-merge-limits.service";
import { PostgresqlMergeLinksService } from "../postgresql-merge/modules/postgresql-merge-links/postgresql-merge-links.service";
import { PostgresqlMergeRowsService } from "../postgresql-merge/modules/postgresql-merge-rows/postgresql-merge-rows.service";
import { PostgresqlMergeSqlService } from "../postgresql-merge/modules/postgresql-merge-sql/postgresql-merge-sql.service";
import { PostgresqlMergeService } from "../postgresql-merge/postgresql-merge.service";
import { PostgresqlPortForwardService } from "../postgresql-port-forward/postgresql-port-forward.service";
import { PostgresqlRefreshService } from "../postgresql-refresh/postgresql-refresh.service";

import { PostgresqlTransferService } from "./postgresql-transfer.service";

import type { FixtureDatabase } from "../../../../../testing/fixtures/fixture-persistence";
import type { PostgresConnection } from "../../../postgresql/postgresql.types";
import type { PostgresqlTransferPlan } from "./postgresql-transfer.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

const READER_ROLE = "fixture_reader";
const READER_PASSWORD = "fixture_reader_password";

/** `database` as the reader. */
function asReader({ connection }: FixtureDatabase): PostgresConnection {
  return {
    ...connection,
    password: READER_PASSWORD,
    username: READER_ROLE,
  };
}

/** The project's read-only login, made as production makes it: bare, then granted by a start. */
async function createReader({
  admin,
  connection,
}: FixtureDatabase): Promise<void> {
  const superuser = new DataSource({ ...admin, type: "postgres" });
  await superuser.initialize();
  await superuser.query(
    `CREATE ROLE ${READER_ROLE} LOGIN PASSWORD '${READER_PASSWORD}'`,
  );
  await superuser.destroy();

  const owner = new DataSource(
    postgresDataSourceOptions(connection, { entities: [], migrations: [] }),
  );
  await owner.initialize();
  await runMigrationsLocked(owner);
  await owner.destroy();
}

const WIDGET_ONE = "019a0000-0000-7000-8000-000000000001";
const WIDGET_TWO = "019a0000-0000-7000-8000-000000000002";
const WIDGET_THREE = "019a0000-0000-7000-8000-000000000003";

describe(PostgresqlTransferService, () => {
  const { source: local, target: cluster } = useFixtureDatabasePair();
  let service: PostgresqlTransferService;
  let portForward: DeepMocked<PostgresqlPortForwardService>;
  let logger: DeepMocked<LoggerService>;
  const close = vi.fn<() => Promise<void>>();

  beforeAll(async () => {
    await Promise.all([createReader(local), createReader(cluster)]);
    const built = await buildTestingModule(PostgresqlTransferService, {
      mocks: [PostgresqlPortForwardService],
      providers: [
        ExecutionService,
        PostgresqlCredentialsService,
        PostgresqlDumpService,
        PostgresqlMergeCatalogService,
        PostgresqlMergeLimitsService,
        PostgresqlMergeLinksService,
        PostgresqlMergeRowsService,
        PostgresqlMergeService,
        PostgresqlMergeSqlService,
        PostgresqlRefreshService,
        PostgresqlTablesService,
        PostgresqlUtilitiesService,
        PostgresqlViewsService,
      ],
    });
    service = built.instance;
    portForward = built.mock(PostgresqlPortForwardService);
    logger = built.mock(LoggerService);
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    for (const database of [local, cluster]) {
      await database.query("TRUNCATE TABLE fixture.parts, fixture.widgets");
      await database.query(
        "ALTER TABLE fixture.widgets DROP COLUMN IF EXISTS extra",
      );
    }
    close.mockClear();
    portForward.open.mockReset();
    portForward.open.mockResolvedValue({
      close,
      connect: (environment, access) => {
        const database = environment === "production" ? cluster : local;
        return access === "read" ? asReader(database) : database.connection;
      },
    });
    logger.log.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** A plan for the fixture project, overridden by `overrides`. */
  const plan = (
    overrides: Partial<PostgresqlTransferPlan> = {},
  ): PostgresqlTransferPlan => ({
    direct: false,
    dryRun: false,
    filters: new Map<string, string>(),
    local: local.connection,
    mode: "merge",
    project: "fixture",
    refreshViews: false,
    source: "local",
    target: "production",
    ...overrides,
  });

  /** The widgets of `database` as `id: display_name`. */
  async function widgetsOf(
    database: FixtureDatabase,
  ): Promise<Record<string, string>> {
    const rows = await database.query<{ display_name: string; id: string }>(
      "SELECT id, display_name FROM fixture.widgets",
    );
    return Object.fromEntries(rows.map((row) => [row.id, row.display_name]));
  }

  /** What the service logged, one line each. */
  const logged = (): string[] =>
    logger.log.mock.calls.map(([message]) => String(message));

  it(
    "opens one forward for the project, and closes it",
    async () => {
      expect.hasAssertions();

      await service.run(plan());

      expect(portForward.open).toHaveBeenCalledExactlyOnceWith({
        access: ["write"],
        project: "fixture",
      });
      expect(close).toHaveBeenCalledExactlyOnceWith();
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "syncs one cluster database to another over the same forward",
    async () => {
      expect.hasAssertions();

      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'staging')",
        [WIDGET_ONE],
      );

      await service.run(plan({ source: "staging", target: "production" }));

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_ONE]: "staging",
      });
      expect(portForward.open).toHaveBeenCalledExactlyOnceWith({
        access: ["read", "write"],
        project: "fixture",
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each(["merge", "replace"] as const)(
    "copies staging onto production by %s at the local host, opening no forward",
    async (mode) => {
      expect.hasAssertions();

      const { admin, connection } = cluster;
      const superuser = new DataSource({ ...admin, type: "postgres" });
      await superuser.initialize();
      onTestFinished(async () => {
        await superuser.destroy();
      });

      const [staging, production] = await Promise.all(
        ["staging", "production"].map(async (environment) => {
          const database = `fixture_${environment}`;
          await superuser.query(`DROP DATABASE IF EXISTS ${database}`);
          await superuser.query(
            `CREATE DATABASE ${database} OWNER ${connection.username}`,
          );
          const owner = new DataSource({
            ...connection,
            database,
            type: "postgres",
          });
          await owner.initialize();
          onTestFinished(async () => {
            await owner.destroy();
          });
          await owner.query("CREATE SCHEMA fixture");
          await owner.query(
            "CREATE TABLE fixture.labels (id integer PRIMARY KEY, name text NOT NULL)",
          );
          return owner;
        }),
      );
      await staging?.query(
        "INSERT INTO fixture.labels VALUES (1, 'new'), (2, 'changed')",
      );
      await production?.query(
        "INSERT INTO fixture.labels VALUES (2, 'old'), (3, 'extra')",
      );

      await service.run(
        plan({
          direct: true,
          local: connection,
          mode,
          source: "staging",
          target: "production",
        }),
      );

      const rows: unknown = await production?.query(
        "SELECT id, name FROM fixture.labels ORDER BY id",
      );

      expect(rows).toStrictEqual([
        { id: 1, name: "new" },
        { id: 2, name: "changed" },
        ...(mode === "merge" ? [{ id: 3, name: "extra" }] : []),
      ]);
      expect(portForward.open).not.toHaveBeenCalled();
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "closes the forward when the sync fails",
    async () => {
      expect.hasAssertions();

      await expect(
        service.run(plan({ tables: ["no_such_table"] })),
      ).rejects.toThrow(/no_such_table/u);

      expect(close).toHaveBeenCalledExactlyOnceWith();
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a sync with no tables, and closes the forward",
    async () => {
      expect.hasAssertions();

      await expect(service.run(plan({ tables: [] }))).rejects.toThrow(
        /has no tables in schema fixture/u,
      );

      expect(close).toHaveBeenCalledExactlyOnceWith();
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges from local into the cluster: the cluster gains the local rows and keeps its own",
    async () => {
      expect.hasAssertions();

      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'local'), ($2, 'shared, local value')",
        [WIDGET_ONE, WIDGET_TWO],
      );
      await cluster.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'shared, cluster value'), ($2, 'cluster only')",
        [WIDGET_TWO, WIDGET_THREE],
      );

      await service.run(plan());

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_ONE]: "local",
        [WIDGET_THREE]: "cluster only",
        [WIDGET_TWO]: "shared, local value",
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "merges from the cluster into local: the local database gains the cluster rows and keeps its own",
    async () => {
      expect.hasAssertions();

      await cluster.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'cluster')",
        [WIDGET_ONE],
      );
      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'local only')",
        [WIDGET_TWO],
      );

      await service.run(plan({ source: "production", target: "local" }));

      await expect(widgetsOf(local)).resolves.toStrictEqual({
        [WIDGET_ONE]: "cluster",
        [WIDGET_TWO]: "local only",
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "moves every table of the schema but the migrations and typeorm_metadata tables when none is named",
    async () => {
      expect.hasAssertions();

      await local.query("CREATE TABLE fixture.typeorm_metadata (type text)");
      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'parent')",
        [WIDGET_ONE],
      );
      await local.query(
        "INSERT INTO fixture.parts (label, widget_id) VALUES ('child', $1)",
        [WIDGET_ONE],
      );

      await service.run(plan());

      await expect(
        cluster.query("SELECT id FROM fixture.parts"),
      ).resolves.toHaveLength(1);
      expect(logged().join("\n")).not.toContain("migrations");
      expect(logged().join("\n")).not.toContain("typeorm_metadata");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "moves only the tables it is named",
    async () => {
      expect.hasAssertions();

      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'parent')",
        [WIDGET_ONE],
      );
      await local.query(
        "INSERT INTO fixture.parts (label, widget_id) VALUES ('child', $1)",
        [WIDGET_ONE],
      );

      await service.run(plan({ tables: ["widgets"] }));

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_ONE]: "parent",
      });
      await expect(
        cluster.query("SELECT id FROM fixture.parts"),
      ).resolves.toHaveLength(0);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "writes nothing on a dry run of a merge, and says what it would write",
    async () => {
      expect.hasAssertions();

      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'local')",
        [WIDGET_ONE],
      );

      await service.run(plan({ dryRun: true, tables: ["widgets"] }));

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({});
      expect(logged().join("\n")).toMatch(/fixture\.widgets.*1 to insert/su);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "replaces: the target ends with the source's rows and definitions, and nothing else",
    async () => {
      expect.hasAssertions();

      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'local')",
        [WIDGET_ONE],
      );
      await cluster.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'cluster only')",
        [WIDGET_THREE],
      );
      await cluster.query("ALTER TABLE fixture.widgets ADD COLUMN extra text");

      await service.run(plan({ mode: "replace" }));

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_ONE]: "local",
      });
      await expect(
        cluster.query(
          "SELECT 1 FROM information_schema.columns WHERE table_schema = 'fixture' AND table_name = 'widgets' AND column_name = 'extra'",
        ),
      ).resolves.toHaveLength(0);

      // The recreated table is still the reader's to read.
      const reader = new DataSource({ ...asReader(cluster), type: "postgres" });
      await reader.initialize();
      onTestFinished(async () => reader.destroy());
      const rows = await reader.query<unknown[]>(
        "SELECT id FROM fixture.widgets",
      );

      expect(rows).toHaveLength(1);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  /**
   * Views in the cluster over the widgets: one direct, one materialized over
   * that, both in a schema no sync touches, dropped after the test.
   */
  async function createReports(): Promise<void> {
    await cluster.query("CREATE SCHEMA reports");
    onTestFinished(async () => {
      await cluster.query("DROP SCHEMA reports CASCADE");
    });
    await cluster.query(
      `CREATE VIEW reports."Widget names" WITH (security_barrier) AS
       SELECT id, display_name FROM fixture.widgets`,
    );
    await cluster.query(
      `COMMENT ON VIEW reports."Widget names" IS 'every name'`,
    );
    await cluster.query(
      `GRANT SELECT ON reports."Widget names" TO ${READER_ROLE}`,
    );
    await cluster.query(
      `CREATE MATERIALIZED VIEW reports.name_counts AS
       SELECT display_name, count(*)::integer AS widgets
       FROM reports."Widget names" GROUP BY display_name`,
    );
    await cluster.query(
      "CREATE UNIQUE INDEX name_counts_name ON reports.name_counts (display_name)",
    );
  }

  /** Everything a replace must put back of a view. */
  const reports = async (): Promise<unknown[]> =>
    cluster.query(
      `SELECT relation.relname, relation.relkind, relation.reloptions,
         relation.relacl::text AS grants, pg_get_viewdef(relation.oid) AS definition,
         (SELECT description FROM pg_description WHERE objoid = relation.oid) AS comment,
         (SELECT array_agg(indexrelid::regclass::text) FROM pg_index WHERE indrelid = relation.oid) AS indexes
       FROM pg_class AS relation
       WHERE relation.relnamespace = 'reports'::regnamespace AND relation.relkind IN ('v', 'm')
       ORDER BY relation.relname`,
    );

  it(
    "replaces tables that views read, and puts the views back whole over the new rows",
    async () => {
      expect.hasAssertions();

      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'local')",
        [WIDGET_ONE],
      );
      await createReports();
      const before = await reports();

      expect(before).toHaveLength(2);

      await service.run(plan({ mode: "replace" }));

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_ONE]: "local",
      });
      await expect(reports()).resolves.toStrictEqual(before);
      await expect(
        cluster.query("SELECT * FROM reports.name_counts"),
      ).resolves.toStrictEqual([{ display_name: "local", widgets: 1 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "leaves the tables and their views as they were when a view no longer fits",
    async () => {
      expect.hasAssertions();

      await cluster.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'cluster only')",
        [WIDGET_THREE],
      );
      await cluster.query("ALTER TABLE fixture.widgets ADD COLUMN extra text");
      await createReports();
      await cluster.query(
        "CREATE VIEW reports.extras AS SELECT extra FROM fixture.widgets",
      );
      const before = await reports();

      await expect(service.run(plan({ mode: "replace" }))).rejects.toThrow(
        /psql failed.*column "extra" does not exist/su,
      );

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_THREE]: "cluster only",
      });
      await expect(reports()).resolves.toStrictEqual(before);

      await cluster.query("DROP VIEW reports.extras");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "fails the dry run of a replace when a client tool is missing, and closes the forward",
    async () => {
      expect.hasAssertions();

      vi.spyOn(
        PostgresqlUtilitiesService.prototype,
        "ensureTool",
      ).mockRejectedValue(new Error("pg_dump was not found on your PATH"));

      await expect(
        service.run(plan({ dryRun: true, mode: "replace" })),
      ).rejects.toThrow(/pg_dump was not found/u);

      expect(close).toHaveBeenCalledExactlyOnceWith();
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each([
    { behind: "source", dryRun: false },
    { behind: "source", dryRun: true },
    { behind: "target", dryRun: false },
  ])(
    "refuses a replace whose $behind is behind on migrations (dry run: $dryRun)",
    async ({ behind, dryRun }) => {
      expect.hasAssertions();

      const ahead = behind === "source" ? cluster : local;
      await ahead.query(
        "INSERT INTO fixture.migrations (timestamp, name) VALUES (1900000000000, 'AddExtra1')",
      );
      onTestFinished(async () => {
        await ahead.query(
          "DELETE FROM fixture.migrations WHERE name = 'AddExtra1'",
        );
      });
      await cluster.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'cluster only')",
        [WIDGET_THREE],
      );

      await expect(
        service.run(plan({ dryRun, mode: "replace" })),
      ).rejects.toThrow(
        behind === "source"
          ? /local .* has not run AddExtra1/u
          : /fixture_production in the cluster has not run AddExtra1/u,
      );

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_THREE]: "cluster only",
      });
      expect(close).toHaveBeenCalledExactlyOnceWith();
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "replaces a target that still records migrations older than any the two share, as a squash leaves",
    async () => {
      expect.hasAssertions();

      await cluster.query(
        "INSERT INTO fixture.migrations (timestamp, name) VALUES (1, 'Squashed1')",
      );
      onTestFinished(async () => {
        await cluster.query(
          "DELETE FROM fixture.migrations WHERE name = 'Squashed1'",
        );
      });
      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'local')",
        [WIDGET_ONE],
      );

      await service.run(plan({ mode: "replace" }));

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_ONE]: "local",
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refuses a replace from a source with no migrations table",
    async () => {
      expect.hasAssertions();

      await local.query("ALTER TABLE fixture.migrations RENAME TO moved");
      onTestFinished(async () => {
        await local.query("ALTER TABLE fixture.moved RENAME TO migrations");
      });

      await expect(
        service.run(plan({ mode: "replace", tables: ["widgets"] })),
      ).rejects.toThrow(/local .* has not run CreateWidgets1767225600000/u);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "changes nothing on a dry run of a replace, and names the tables it would replace",
    async () => {
      expect.hasAssertions();

      await cluster.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'cluster only')",
        [WIDGET_THREE],
      );

      await service.run(plan({ dryRun: true, mode: "replace" }));

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_THREE]: "cluster only",
      });
      expect(logged().join("\n")).toContain("fixture.widgets");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "opens the forward for reading only when nothing in the cluster is written",
    async () => {
      expect.hasAssertions();

      await service.run(plan({ source: "production", target: "local" }));

      expect(portForward.open).toHaveBeenCalledExactlyOnceWith({
        access: ["read"],
        project: "fixture",
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each(["merge", "replace"] as const)(
    "syncs by %s from a source that may only read and has no search_path",
    async (mode) => {
      expect.hasAssertions();

      await cluster.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'cluster')",
        [WIDGET_ONE],
      );
      await cluster.query(
        "INSERT INTO fixture.parts (label, widget_id) VALUES ('child', $1)",
        [WIDGET_ONE],
      );
      const reader = new DataSource({
        ...asReader(cluster),
        type: "postgres",
      });
      await reader.initialize();
      onTestFinished(async () => reader.destroy());

      await expect(
        reader.query(
          "INSERT INTO fixture.widgets (display_name) VALUES ('refused')",
        ),
      ).rejects.toThrow(/permission denied/u);
      await expect(
        reader.query<{ search_path: string }[]>("SHOW search_path"),
      ).resolves.toStrictEqual([{ search_path: '"$user", public' }]);

      await service.run(plan({ mode, source: "production", target: "local" }));

      await expect(widgetsOf(local)).resolves.toStrictEqual({
        [WIDGET_ONE]: "cluster",
      });
      await expect(
        local.query("SELECT label FROM fixture.parts"),
      ).resolves.toStrictEqual([{ label: "child" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "copies only the filtered rows and their children from a cluster source",
    async () => {
      expect.hasAssertions();

      await cluster.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'kept'), ($2, 'left out')",
        [WIDGET_ONE, WIDGET_TWO],
      );
      await cluster.query(
        "INSERT INTO fixture.parts (label, widget_id) VALUES ('kept part', $1), ('left part', $2), ('loose part', NULL)",
        [WIDGET_ONE, WIDGET_TWO],
      );

      await service.run(
        plan({
          filters: new Map([["fixture.widgets", "display_name = 'kept'"]]),
          source: "production",
          target: "local",
        }),
      );

      await expect(widgetsOf(local)).resolves.toStrictEqual({
        [WIDGET_ONE]: "kept",
      });
      await expect(
        local.query("SELECT label FROM fixture.parts ORDER BY label"),
      ).resolves.toStrictEqual([
        { label: "kept part" },
        { label: "loose part" },
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "shows the merged rows in the target's materialized views, only when asked",
    async () => {
      expect.hasAssertions();

      await local.query(
        "CREATE MATERIALIZED VIEW fixture.part_labels AS SELECT label FROM fixture.parts",
      );
      onTestFinished(async () => {
        await local.query("DROP MATERIALIZED VIEW fixture.part_labels");
      });
      await cluster.query(
        "INSERT INTO fixture.parts (label) VALUES ('seeded')",
      );
      const options = { source: "production", target: "local" } as const;

      await service.run(plan(options));

      await expect(
        local.query("SELECT label FROM fixture.part_labels"),
      ).resolves.toStrictEqual([]);

      // Nothing left to merge: the stale view still comes right.
      await service.run(plan({ ...options, refreshViews: true }));

      await expect(
        local.query("SELECT label FROM fixture.part_labels"),
      ).resolves.toStrictEqual([{ label: "seeded" }]);
      expect(logged().join("\n")).toContain("fixture.part_labels");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "refreshes the target's materialized views after a replace",
    async () => {
      expect.hasAssertions();

      await cluster.query(
        "CREATE MATERIALIZED VIEW fixture.constant AS SELECT 1 AS one WITH NO DATA",
      );
      onTestFinished(async () => {
        await cluster.query("DROP MATERIALIZED VIEW fixture.constant");
      });

      await service.run(plan({ mode: "replace", refreshViews: true }));

      await expect(
        cluster.query("SELECT one FROM fixture.constant"),
      ).resolves.toStrictEqual([{ one: 1 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each(["merge", "replace"] as const)(
    "names the materialized views on a dry run of a %s, and refreshes none",
    async (mode) => {
      expect.hasAssertions();

      await cluster.query(
        "CREATE MATERIALIZED VIEW fixture.part_labels AS SELECT label FROM fixture.parts WITH NO DATA",
      );
      onTestFinished(async () => {
        await cluster.query("DROP MATERIALIZED VIEW fixture.part_labels");
      });

      await service.run(plan({ dryRun: true, mode, refreshViews: true }));

      await expect(
        cluster.query("SELECT label FROM fixture.part_labels"),
      ).rejects.toThrow(/has not been populated/u);
      expect(logged().join("\n")).toContain("fixture.part_labels");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "fires the change triggers of the tables it replaces, which the restore creates after the rows",
    async () => {
      expect.hasAssertions();

      for (const database of [local, cluster]) {
        await database.query("CREATE SCHEMA marks");
        await database.query("CREATE TABLE marks.changes (source text)");
        await database.query(
          `CREATE FUNCTION marks.mark() RETURNS trigger LANGUAGE plpgsql AS $$
           BEGIN INSERT INTO marks.changes VALUES (TG_TABLE_NAME); RETURN NULL; END $$`,
        );
        await database.query(
          `CREATE TRIGGER mark AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON fixture.widgets
           FOR EACH STATEMENT EXECUTE FUNCTION marks.mark()`,
        );
      }
      onTestFinished(async () => {
        for (const database of [local, cluster]) {
          await database.query("DROP SCHEMA marks CASCADE");
        }
      });
      await local.query(
        "INSERT INTO fixture.widgets (id, display_name) VALUES ($1, 'local')",
        [WIDGET_ONE],
      );

      await service.run(plan({ mode: "replace" }));

      await expect(widgetsOf(cluster)).resolves.toStrictEqual({
        [WIDGET_ONE]: "local",
      });
      await expect(
        cluster.query("SELECT source FROM marks.changes"),
      ).resolves.toStrictEqual([{ source: "widgets" }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "succeeds when the target's schema has no materialized views",
    async () => {
      expect.hasAssertions();

      await service.run(plan({ refreshViews: true }));

      expect(logged().join("\n")).toContain(
        "Skipped refreshing: no materialized views",
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
