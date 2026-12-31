import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  pauseCronJob,
  startPostgresContainer,
} from "../../../../../testing/postgres-container/postgres-container.utilities";
import { postgresDataSourceOptions } from "../postgresql-connection/postgresql-connection.utilities";

import {
  MAX_CONCURRENT_ANALYTICAL_QUERIES,
  SET_DUCKLAKE_MEMORY_LIMIT_SQL,
} from "./analytical-ingest.constants";
import { AnalyticalIngestService } from "./analytical-ingest.service";

import type { StartedPostgresContainer } from "../../../../../testing/postgres-container/postgres-container.types";
import type {
  AnalyticalStatement,
  PostgresConnection,
} from "../../postgresql.types";
import type { LoggerService } from "@codebase/observability";
import type { MigrationInterface, QueryRunner } from "typeorm";

// 🔐 Private Constants

/** `event_tag`'s twin adds its event's start; `event_head` is a materialized view. */
const TABLES = ["event", "event_tag", "event_head"];

/** Enough rows that DuckLake writes files instead of inlining them. */
const EVENTS = 3000;

/** How long pg_cron has to finish one run of the job. */
const CRON_RUN_TIMEOUT_MS = 30_000;

/** The job's name: its database, then its schema. */
const JOB = "ingest_analytical_data/fixture_testing/fixture";

/** The service the fixture's migrations install through. */
const ANALYTICAL_INGEST = new AnalyticalIngestService(
  createMock<LoggerService>(),
);

// 🧩 Helpers

/** A project migration as caelundas-db's will be: source tables, the ingest, then the lake. */
class FixtureAnalyticalMigration1700000000000 implements MigrationInterface {
  public async down(queryRunner: QueryRunner): Promise<void> {
    await ANALYTICAL_INGEST.uninstall(queryRunner, "fixture");
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE fixture.event (id integer PRIMARY KEY, name text NOT NULL, "start" timestamptz NOT NULL);
       CREATE TABLE fixture.event_tag (event_id integer NOT NULL, tag text NOT NULL);
       INSERT INTO fixture.event SELECT n, 'event ' || n, timestamptz '2020-01-01' + n * interval '1 day' FROM generate_series(1, ${EVENTS}) n;
       INSERT INTO fixture.event_tag SELECT n, 'tag ' || (n % 3) FROM generate_series(1, ${EVENTS}) n;
       CREATE MATERIALIZED VIEW fixture.event_head AS SELECT id FROM fixture.event WHERE id <= 10`,
    );
    await ANALYTICAL_INGEST.install(queryRunner, "fixture", TABLES);
    await queryRunner.query(
      `CREATE TABLE fixture_analytical.event (id integer, name text NOT NULL, "start" timestamptz) USING ducklake;
       CREATE TABLE fixture_analytical.event_tag (event_id integer, tag text, "start" timestamptz) USING ducklake;
       CREATE TABLE fixture_analytical.event_head (id integer) USING ducklake;
       CALL ducklake.set_partition('fixture_analytical.event'::regclass, 'year("start")');
       CALL ducklake.set_sort('fixture_analytical.event'::regclass, 'start');
       CREATE VIEW fixture_analytical.event_tag_source AS
         SELECT t.event_id, t.tag, e."start" FROM fixture.event_tag t JOIN fixture.event e ON e.id = t.event_id`,
    );
  }
}

/** A project migration that makes a small DuckLake table in `fixture_analytical`, for the query helper. */
class FixtureLakeMigration1700000000001 implements MigrationInterface {
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP SCHEMA fixture_analytical CASCADE");
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE SCHEMA fixture_analytical;
       CREATE TABLE fixture_analytical.event (region text, amount integer) USING ducklake;
       INSERT INTO fixture_analytical.event
         SELECT CASE n % 3 WHEN 0 THEN 'north' WHEN 1 THEN 'south' ELSE 'west' END, n
         FROM generate_series(1, 300) AS n`,
    );
  }
}

/** `sql`, sorted by its first column. */
function sorted(sql: string): AnalyticalStatement {
  return { sort: ["1"], sql };
}

// 🧪 Tests

describe("analytical ingest", () => {
  let container: StartedPostgresContainer;
  let owner: DataSource;
  let admin: DataSource;

  /** Opens a data source on one connection. */
  async function open(
    connection: Omit<PostgresConnection, "schema"> & { schema?: string },
  ): Promise<DataSource> {
    const dataSource = new DataSource(
      postgresDataSourceOptions(
        { schema: "public", ...connection },
        { entities: [], migrations: [] },
      ),
    );
    return dataSource.initialize();
  }

  /** Runs what pg_cron would run, without waiting for its minute. */
  async function runJob(): Promise<void> {
    const [job] = await admin.query<{ command: string }[]>(
      "SELECT command FROM cron.job WHERE jobname = $1",
      [JOB],
    );
    await owner.query(job?.command ?? "missing job");
  }

  async function rows(sql: string): Promise<Record<string, unknown>[]> {
    return owner.query<Record<string, unknown>[]>(sql);
  }

  async function eventFiles(dataSource: DataSource): Promise<string[]> {
    const files = await dataSource.query<{ file: string }[]>(
      "SELECT r['data_file']::text AS file FROM ducklake.list_files('fixture_analytical', 'event') r",
    );
    return files.map(({ file }) => file);
  }

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [FixtureAnalyticalMigration1700000000000],
      project: "fixture",
    });
    owner = await open(container.connection);
    admin = await open(container.admin);
    // The tests run the job's command themselves, so the schedule must not.
    await pauseCronJob(container.admin, JOB);
  });

  afterAll(async () => {
    await owner.destroy();
    await admin.destroy();
    await container.stop();
  });

  it("schedules one job a minute in the project's database, as the project's role", async () => {
    await expect(
      admin.query<unknown[]>(
        "SELECT schedule, database, username FROM cron.job WHERE jobname = $1",
        [JOB],
      ),
    ).resolves.toStrictEqual([
      {
        database: "fixture_testing",
        schedule: "* * * * *",
        username: "fixture_username",
      },
    ]);
  });

  it("ingests existing rows on the first run, joined through the source view", async () => {
    await runJob();

    await expect(
      rows(
        `SELECT (SELECT count(*) FROM fixture_analytical.event)::int AS events,
                (SELECT count(*) FROM fixture_analytical.event_tag WHERE "start" IS NOT NULL)::int AS tags,
                (SELECT count(*) FROM fixture_analytical.event_head)::int AS heads`,
      ),
    ).resolves.toStrictEqual([{ events: EVENTS, heads: 10, tags: EVENTS }]);
  });

  it("keeps the database's files under its own path, from the migration's first table on", async () => {
    const files = await eventFiles(owner);

    expect(files.length).toBeGreaterThan(0);
    expect(
      files.every((file) =>
        file.startsWith(
          "/var/lib/postgresql/data/ducklake/fixture_testing/fixture_analytical/event/",
        ),
      ),
    ).toBe(true);
  });

  it("skips a schema nobody has written to", async () => {
    const before = await ANALYTICAL_INGEST.readSnapshot(owner);

    await runJob();

    await expect(ANALYTICAL_INGEST.readSnapshot(owner)).resolves.toBe(before);
  });

  it("reads a new snapshot once a refresh has copied a change", async () => {
    const before = await ANALYTICAL_INGEST.readSnapshot(owner);

    await expect(ANALYTICAL_INGEST.readSnapshot(owner)).resolves.toBe(before);
    await owner.query("UPDATE fixture.event SET name = name WHERE id = 1");
    await expect(ANALYTICAL_INGEST.readSnapshot(owner)).resolves.toBe(before);
    await runJob();

    expect(Number(await ANALYTICAL_INGEST.readSnapshot(owner))).toBeGreaterThan(
      Number(before),
    );
  });

  it.each([
    [
      "insert",
      "INSERT INTO fixture.event VALUES (90001, 'new', '2021-01-01')",
      EVENTS + 1,
    ],
    [
      "update",
      "UPDATE fixture.event SET name = 'renamed' WHERE id = 90001",
      EVENTS + 1,
    ],
    ["delete", "DELETE FROM fixture.event WHERE id = 90001", EVENTS],
  ])("ingests an %s on the next run", async (_kind, write, count) => {
    await owner.query(write);

    await runJob();

    await expect(
      rows(
        "SELECT count(*)::int AS n, count(*) FILTER (WHERE name = 'renamed')::int AS renamed FROM fixture_analytical.event",
      ),
    ).resolves.toStrictEqual([
      { n: count, renamed: write.startsWith("UPDATE") ? 1 : 0 },
    ]);
  });

  it("ingests a truncate on the next run", async () => {
    await owner.query("TRUNCATE fixture.event_tag");

    await runJob();

    await expect(
      rows("SELECT count(*)::int AS n FROM fixture_analytical.event_tag"),
    ).resolves.toStrictEqual([{ n: 0 }]);
  });

  it("rebuilds everything when the files are gone, keeping partition and sort", async () => {
    await admin.query<unknown[]>(
      "COPY (SELECT 1) TO PROGRAM 'rm -rf /var/lib/postgresql/data/ducklake/fixture_testing'",
    );

    await runJob();

    await expect(
      rows(
        `SELECT count(*)::int AS n, count(name)::int AS named, max("start") IS NOT NULL AS started FROM fixture_analytical.event`,
      ),
    ).resolves.toStrictEqual([{ n: EVENTS, named: EVENTS, started: true }]);
    await expect(eventFiles(owner)).resolves.toStrictEqual(
      expect.arrayContaining([expect.stringContaining("/event/year=2021/")]),
    );
    await expect(
      rows(
        "SELECT e.expression FROM ducklake.ducklake_sort_expression e JOIN ducklake.ducklake_sort_info i USING (sort_id, table_id) JOIN ducklake.ducklake_table t USING (table_id) WHERE i.end_snapshot IS NULL AND t.end_snapshot IS NULL",
      ),
    ).resolves.toStrictEqual([{ expression: '"start"' }]);
  });

  it("rewrites on a direct call with nothing changed, and rebuilds on request", async () => {
    const before = Number(await ANALYTICAL_INGEST.readSnapshot(owner));

    await owner.query(
      "CALL fixture_analytical.ingest_analytical_data('fixture', ARRAY['event', 'event_tag'])",
    );
    const rewritten = Number(await ANALYTICAL_INGEST.readSnapshot(owner));
    await owner.query(
      "CALL fixture_analytical.ingest_analytical_data('fixture', ARRAY['event', 'event_tag'], rebuild => true)",
    );

    expect(rewritten).toBeGreaterThan(before);
    await expect(
      rows("SELECT count(*)::int AS n FROM fixture_analytical.event"),
    ).resolves.toStrictEqual([{ n: EVENTS }]);
  });

  it("leaves a session at the query memory limit, not the ingest's", async () => {
    const session = await open(container.connection);
    const limit =
      "SELECT * FROM ducklake.query('SELECT current_setting(''memory_limit'') AS memory')";

    await session.query<unknown[]>(
      "CALL fixture_analytical.ingest_analytical_data('fixture', ARRAY['event', 'event_tag'])",
    );
    const afterIngest = await session.query<unknown[]>(limit);
    await session.query(SET_DUCKLAKE_MEMORY_LIMIT_SQL);

    // duckdb.max_memory = 256MB, which DuckDB reports in binary units.
    expect(afterIngest).toStrictEqual([{ memory: "244.1 MiB" }]);
    await expect(session.query<unknown[]>(limit)).resolves.toStrictEqual(
      afterIngest,
    );
    await session.destroy();
  });

  it("gives the ingest somewhere to spill, once a session", async () => {
    const session = await open(container.connection);
    const call =
      "CALL fixture_analytical.ingest_analytical_data('fixture', ARRAY['event', 'event_tag'])";

    await session.query(call);
    await session.query(call);

    await expect(
      session.query<unknown[]>(
        "SELECT * FROM ducklake.query('SELECT current_setting(''temp_directory'') AS spill')",
      ),
    ).resolves.toStrictEqual([
      { spill: "/var/lib/postgresql/data/ducklake/fixture_testing/.spill" },
    ]);
    await session.destroy();
  });

  it("deletes the files of rewrites too old for any reader", async () => {
    const call =
      "CALL fixture_analytical.ingest_analytical_data('fixture', ARRAY['event', 'event_tag'])";
    const replaced = await eventFiles(owner);
    await owner.query(call);
    // Ages the snapshots past the procedure's retention.
    const superuser = await open({
      ...container.admin,
      database: container.connection.database,
    });
    await superuser.query(
      "UPDATE ducklake.ducklake_snapshot SET snapshot_time = snapshot_time - interval '1 day'",
    );
    await superuser.destroy();

    // One run expires the old snapshots, and the next deletes their files.
    await owner.query(call);
    await owner.query(call);

    const [left] = await rows(
      `SELECT count(*)::int AS n FROM ducklake.query('SELECT file FROM glob(''${replaced[0] ?? "missing"}'')')`,
    );
    expect(left).toStrictEqual({ n: 0 });
  });

  it("copies enum columns as text, keeping nulls and empty strings", async () => {
    await owner.query(
      `CREATE TYPE fixture.kind AS ENUM ('', 'noun');
       CREATE TABLE fixture.word (id integer, kind fixture.kind, doubled integer GENERATED ALWAYS AS (id * 2) VIRTUAL);
       INSERT INTO fixture.word VALUES (1, ''), (2, 'noun'), (3, NULL);
       CREATE TABLE fixture_analytical.word (id integer, kind text, doubled integer) USING ducklake`,
    );
    const call =
      "CALL fixture_analytical.ingest_analytical_data('fixture', ARRAY['word'])";

    // Twice on one session, as a staging table must not outlive its run.
    await owner.query(call);
    await owner.query(call);

    await expect(
      rows("SELECT id, kind, doubled FROM fixture_analytical.word ORDER BY id"),
    ).resolves.toStrictEqual([
      { doubled: 2, id: 1, kind: "" },
      { doubled: 4, id: 2, kind: "noun" },
      { doubled: 6, id: 3, kind: null },
    ]);
  });

  it("is run by pg_cron itself", async () => {
    await owner.query(
      "INSERT INTO fixture.event VALUES (90002, 'cron', '2021-01-01')",
    );
    await admin.query<unknown[]>(
      "UPDATE cron.job SET active = true, schedule = '1 seconds' WHERE jobname = $1",
      [JOB],
    );

    await expect
      .poll(
        async () =>
          rows(
            "SELECT count(*)::int AS n FROM fixture_analytical.event WHERE id = 90002",
          ),
        { interval: 500, timeout: CRON_RUN_TIMEOUT_MS },
      )
      .toStrictEqual([{ n: 1 }]);
    await pauseCronJob(container.admin, JOB);
  });

  describe("in a second database", () => {
    let other: DataSource;
    let queryRunner: QueryRunner;

    beforeAll(async () => {
      await admin.query("CREATE DATABASE fixture_other OWNER fixture_username");
      const superuser = await open({
        ...container.admin,
        database: "fixture_other",
      });
      await superuser.query(
        "CREATE EXTENSION pg_duckdb; CREATE EXTENSION pg_ducklake",
      );
      await superuser.destroy();
      other = await open({
        ...container.connection,
        database: "fixture_other",
      });
      queryRunner = other.createQueryRunner();
      await queryRunner.query(
        `CREATE SCHEMA fixture; CREATE SCHEMA fixture_analytical;
         CREATE TABLE fixture.event (id integer)`,
      );
    });

    afterAll(async () => {
      await queryRunner.release();
      await other.destroy();
    });

    it("refuses to install once a DuckLake table sits on the shared path", async () => {
      await queryRunner.query(
        "CREATE TABLE fixture_analytical.early (id integer) USING ducklake",
      );

      await expect(
        ANALYTICAL_INGEST.install(queryRunner, "fixture", ["event"]),
      ).rejects.toThrow("before the first DuckLake table");

      await queryRunner.query("DROP TABLE fixture_analytical.early");
    });

    it("writes under its own path, sharing no file with the first database", async () => {
      await ANALYTICAL_INGEST.install(queryRunner, "fixture", ["event"]);
      // This database's job, so its own minute does not run beside the call below.
      await pauseCronJob(
        container.admin,
        "ingest_analytical_data/fixture_other/fixture",
      );
      await queryRunner.query(
        `CREATE TABLE fixture_analytical.event (id integer) USING ducklake;
         INSERT INTO fixture.event SELECT generate_series(1, ${EVENTS});
         CALL fixture_analytical.ingest_analytical_data('fixture', ARRAY['event'])`,
      );
      const session = await open({
        ...container.connection,
        database: "fixture_other",
      });

      const files = await eventFiles(session);
      await session.destroy();
      // Installing again keeps the path, though DuckLake tables now exist.
      await ANALYTICAL_INGEST.install(queryRunner, "fixture", ["event"]);
      await ANALYTICAL_INGEST.uninstall(queryRunner, "fixture");

      expect(files.length).toBeGreaterThan(0);
      expect(
        files.every((file) =>
          file.startsWith("/var/lib/postgresql/data/ducklake/fixture_other/"),
        ),
      ).toBe(true);
    });
  });

  it("removes the triggers, the procedure, and the job on down, and keeps the data", async () => {
    const migrator = new DataSource(
      postgresDataSourceOptions(container.connection, {
        entities: [],
        migrations: [FixtureAnalyticalMigration1700000000000],
      }),
    );
    await migrator.initialize();

    await migrator.undoLastMigration();
    await migrator.destroy();

    await expect(
      admin.query<unknown[]>("SELECT 1 FROM cron.job WHERE jobname = $1", [
        JOB,
      ]),
    ).resolves.toStrictEqual([]);
    // Catalog and DuckLake reads stay apart: a query over a lake table runs in DuckDB.
    await expect(
      rows(
        `SELECT (SELECT count(*) FROM pg_trigger WHERE tgname = 'mark_analytical_change')::int AS triggers,
                (SELECT count(*) FROM pg_proc WHERE pronamespace = 'fixture_analytical'::regnamespace)::int AS routines,
                to_regclass('fixture_analytical.ingest_changes') IS NULL AS unmarked`,
      ),
    ).resolves.toStrictEqual([{ routines: 0, triggers: 0, unmarked: true }]);
    await expect(
      rows("SELECT count(*)::int AS n FROM fixture_analytical.event"),
    ).resolves.not.toStrictEqual([{ n: 0 }]);
  });

  describe("analytical query", () => {
    let lakeContainer: StartedPostgresContainer;
    let lake: DataSource;

    beforeAll(async () => {
      lakeContainer = await startPostgresContainer({
        migrations: [FixtureLakeMigration1700000000001],
        project: "fixture",
      });
      lake = await open(lakeContainer.connection);
    });

    afterAll(async () => {
      await ANALYTICAL_INGEST.onApplicationShutdown();
      await lake.destroy();
      await lakeContainer.stop();
    });

    it("runs each query on the DuckLake threads it asks for, or the server's", async () => {
      // One connection, so the second query gets the first one's session.
      const session = await openSmall(1);
      const sql =
        "SELECT r['threads']::int AS threads FROM ducklake.query('SELECT current_setting(''threads'') AS threads') AS r";

      await expect(
        ANALYTICAL_INGEST.query(session, { ...sorted(sql), threads: 2 }),
      ).resolves.toStrictEqual([{ threads: 2 }]);
      await expect(
        ANALYTICAL_INGEST.query(session, sorted(sql)),
      ).resolves.toStrictEqual([{ threads: 1 }]);

      await session.destroy();
    });

    it("runs a grouped query over the schema's DuckLake table and returns its rows", async () => {
      await expect(
        ANALYTICAL_INGEST.query(lake, {
          sort: ["region"],
          sql: "SELECT region, count(*)::int AS n, sum(amount)::int AS total FROM event GROUP BY region",
        }),
      ).resolves.toStrictEqual([
        { n: 100, region: "north", total: 15150 },
        { n: 100, region: "south", total: 14950 },
        { n: 100, region: "west", total: 15050 },
      ]);
    });

    it("runs while another process leaves a place, and waits while none is left", async () => {
      const cron = await open({
        ...lakeContainer.connection,
        database: "cron",
      });
      const other = cron.createQueryRunner();
      const take = "SELECT pg_advisory_xact_lock(1, place) FROM";
      const read = async (): Promise<object[]> =>
        ANALYTICAL_INGEST.query(
          lake,
          sorted("SELECT count(*)::int AS n FROM event"),
        );
      await other.startTransaction();
      await other.query(
        `${take} generate_series(2, ${MAX_CONCURRENT_ANALYTICAL_QUERIES}) AS place`,
      );

      await expect(read()).resolves.toStrictEqual([{ n: 300 }]);

      await other.query(`${take} generate_series(1, 1) AS place`);
      const waiting = read();

      await vi.waitFor(async () => {
        await expect(
          cron.query<object[]>(
            "SELECT count(*)::int AS n FROM pg_locks WHERE locktype = 'advisory' AND NOT granted",
          ),
        ).resolves.toStrictEqual([{ n: 1 }]);
      });
      await other.commitTransaction();

      await expect(waiting).resolves.toStrictEqual([{ n: 300 }]);

      await other.release();
      await cron.destroy();
    });

    it("answers on a connection whose first query failed inside DuckDB", async () => {
      const session = new DataSource({
        ...postgresDataSourceOptions(lakeContainer.connection, {
          entities: [],
          migrations: [],
        }),
        // So the second query gets the failed one's connection.
        poolSize: 1,
      });
      await session.initialize();

      await expect(
        ANALYTICAL_INGEST.query(
          session,
          sorted("SELECT region::integer FROM event"),
        ),
      ).rejects.toThrow("Could not convert string");
      await expect(
        ANALYTICAL_INGEST.query(
          session,
          sorted("SELECT count(*)::int AS n FROM event"),
        ),
      ).resolves.toStrictEqual([{ n: 300 }]);
      await session.destroy();
    });

    /** A data source on the lake whose pool holds `poolSize` connections. */
    async function openSmall(poolSize: number): Promise<DataSource> {
      return new DataSource({
        ...postgresDataSourceOptions(lakeContainer.connection, {
          entities: [],
          migrations: [],
        }),
        poolSize,
      }).initialize();
    }

    it("cancels a query DuckDB is still running, freeing its place and session", async () => {
      const session = await openSmall(2);
      // Trillions of rows to read, far past the limit.
      const slow =
        "SELECT count(*) FROM event a, event b, event c, event d, event e WHERE (a.amount + b.amount + c.amount + d.amount + e.amount) % 7 = 0";

      const results = await Promise.allSettled(
        [slow, "SELECT count(*)::int AS n FROM event"].map(async (sql) =>
          ANALYTICAL_INGEST.query(session, sorted(sql)),
        ),
      );

      expect(results).toMatchObject([
        { reason: { message: /statement timeout/ }, status: "rejected" },
        { status: "fulfilled", value: [{ n: 300 }] },
      ]);

      await session.destroy();
    });

    it("does not reuse a session it could not roll back", async () => {
      const session = await openSmall(1);
      const create = session.createQueryRunner.bind(session);
      vi.spyOn(session, "createQueryRunner").mockImplementationOnce(() => {
        const runner = create();
        vi.spyOn(runner, "rollbackTransaction").mockRejectedValue(
          new Error("no rollback"),
        );
        return runner;
      });

      await expect(
        ANALYTICAL_INGEST.query(
          session,
          sorted("SELECT region::integer FROM event"),
        ),
      ).rejects.toThrow("Could not convert string");
      await expect(
        ANALYTICAL_INGEST.query(
          session,
          sorted("SELECT count(*)::int AS n FROM event"),
        ),
      ).resolves.toStrictEqual([{ n: 300 }]);

      await session.destroy();
    });

    it("leaves the session holding little memory, and able to query again", async () => {
      const session = await openSmall(1);
      const count = "SELECT count(*)::int AS n FROM event";

      await ANALYTICAL_INGEST.query(session, sorted(count));

      // 16MB, which DuckDB reports in binary units.
      await expect(
        session.query<unknown[]>(
          "SELECT * FROM ducklake.query('SELECT current_setting(''memory_limit'') AS memory')",
        ),
      ).resolves.toStrictEqual([{ memory: "15.2 MiB" }]);
      await expect(
        ANALYTICAL_INGEST.query(session, sorted(count)),
      ).resolves.toStrictEqual([{ n: 300 }]);

      await session.destroy();
    });

    it("runs the query at the configured memory cap, on the session it runs in", async () => {
      await expect(
        ANALYTICAL_INGEST.query<{ memory: string }>(
          lake,
          sorted(
            "SELECT r['memory']::text AS memory FROM ducklake.query('SELECT current_setting(''memory_limit'') AS memory') AS r",
          ),
        ),
      ).resolves.toStrictEqual([
        // duckdb.max_memory = 256MB, which DuckDB reports in binary units.
        { memory: "244.1 MiB" },
      ]);
    });
  });
});
