import { DataSource } from "typeorm";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { postgresDataSourceOptions } from "../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";

import { startPostgresContainer } from "./postgres-container.utilities";

import type { PostgresConnection } from "../../src/modules/postgresql/postgresql.types";
import type { StartedPostgresContainer } from "./postgres-container.types";

// 🔐 Private Constants

/** The fixture project: its `fixture_testing` database, `fixture` schema, and role. */
const PROJECT = "fixture";

/** Copies a heap table into a DuckLake or plain table, one statement each. */
const COPY_LAKE_A =
  "INSERT INTO fixture.lake_a SELECT id, name FROM fixture.heap_a";
const COPY_LAKE_B =
  "INSERT INTO fixture.lake_b SELECT id, name FROM fixture.heap_b";
const COPY_PLAIN_A =
  "INSERT INTO fixture.plain_a SELECT id, name FROM fixture.heap_a";
const COPY_PLAIN_B =
  "INSERT INTO fixture.plain_b SELECT id, name FROM fixture.heap_b";

/** Both DuckLake counts from one statement, so one snapshot answers both. */
const LAKE_COUNTS =
  "SELECT (SELECT count(*) FROM fixture.lake_a)::int AS a, (SELECT count(*) FROM fixture.lake_b)::int AS b";

/** How long a pg_cron job has to finish one run, at one-second intervals. */
const CRON_RUN_TIMEOUT_MS = 20_000;

/** How many fresh connections the first-use timing measures. */
const FIRST_USE_RUNS = 5;

// 🏷️ Types

/** A finished pg_cron run, from `cron.job_run_details`. */
interface CronRun {
  readonly return_message: string;
  readonly status: string;
}

/** The two DuckLake counts from one statement. */
interface LakeCounts {
  readonly a: number;
  readonly b: number;
}

// 🧩 Helpers

/** Polls the job's history until one run has finished, or the timeout passes. */
async function awaitCronRun(
  admin: DataSource,
  jobId: number,
): Promise<CronRun | undefined> {
  const deadline = Date.now() + CRON_RUN_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const [run] = await admin.query<CronRun[]>(
      "SELECT status, return_message FROM cron.job_run_details WHERE jobid = $1 AND status IN ('succeeded', 'failed') ORDER BY runid DESC LIMIT 1",
      [jobId],
    );
    if (run) return run;
    await new Promise((resolve) => {
      setTimeout(resolve, 250);
    });
  }
  return undefined;
}

/** Counts one fixture table, through the session it is given. */
async function countRows(session: DataSource, table: string): Promise<number> {
  const [row] = await session.query<{ n: number }[]>(
    `SELECT count(*)::int AS n FROM fixture.${table}`,
  );
  return row?.n ?? Number.NaN;
}

// 🧪 Tests

describe("duckLake transactions and pg_cron", () => {
  let container: StartedPostgresContainer;
  let owner: DataSource;
  let sessions: DataSource[] = [];

  /** Opens a session on one connection, tracked for closing after each test. */
  async function openSession(
    connection: Omit<PostgresConnection, "schema"> & {
      schema?: string;
    } = container.connection,
  ): Promise<DataSource> {
    const session = new DataSource(
      postgresDataSourceOptions(
        { schema: "public", ...connection },
        { entities: [], migrations: [] },
      ),
    );
    await session.initialize();
    sessions.push(session);
    return session;
  }

  beforeAll(async () => {
    container = await startPostgresContainer({
      analytical: true,
      migrations: [],
      project: PROJECT,
    });
    owner = new DataSource(
      postgresDataSourceOptions(container.connection, {
        entities: [],
        migrations: [],
      }),
    );
    await owner.initialize();
    await owner.query(
      [
        "CREATE TABLE fixture.heap_a (id integer PRIMARY KEY, name text)",
        "CREATE TABLE fixture.heap_b (id integer PRIMARY KEY, name text)",
        "CREATE TABLE fixture.plain_a (id integer, name text)",
        "CREATE TABLE fixture.plain_b (id integer, name text)",
        "CREATE TABLE fixture.lake_a (id integer, name text) USING ducklake",
        "CREATE TABLE fixture.lake_b (id integer, name text) USING ducklake",
        "INSERT INTO fixture.heap_a (id, name) VALUES (1, 'a'), (2, 'b')",
        "INSERT INTO fixture.heap_b (id, name) VALUES (1, 'x')",
      ].join(";\n"),
    );
  });

  beforeEach(async () => {
    await owner.query(
      "TRUNCATE fixture.lake_a, fixture.lake_b, fixture.plain_a, fixture.plain_b",
    );
  });

  afterEach(async () => {
    await Promise.all(sessions.map(async (session) => session.destroy()));
    sessions = [];
  });

  afterAll(async () => {
    await owner.destroy();
    await container.stop();
  });

  it("shows two DuckLake tables written in one transaction to a reader only at commit", async () => {
    const writer = await openSession();
    const reader = await openSession();

    await writer.query("BEGIN");
    await writer.query(COPY_LAKE_A);
    await writer.query(COPY_LAKE_B);

    await expect(
      reader.query<LakeCounts[]>(LAKE_COUNTS),
    ).resolves.toStrictEqual([{ a: 0, b: 0 }]);

    await writer.query("COMMIT");

    await expect(
      reader.query<LakeCounts[]>(LAKE_COUNTS),
    ).resolves.toStrictEqual([{ a: 2, b: 1 }]);
  });

  it("keeps a repeatable-read reader on one snapshot when a commit lands between its reads", async () => {
    const writer = await openSession();
    const reader = await openSession();

    await reader.query("BEGIN ISOLATION LEVEL REPEATABLE READ");
    await expect(countRows(reader, "lake_a")).resolves.toBe(0);

    await writer.query("BEGIN");
    await writer.query(COPY_LAKE_A);
    await writer.query(COPY_LAKE_B);
    await writer.query("COMMIT");

    await expect(countRows(reader, "lake_b")).resolves.toBe(0);
    await reader.query("COMMIT");

    await expect(countRows(reader, "lake_b")).resolves.toBe(1);
  });

  it("lets a read-committed reader see a split across statements, for heap tables as for DuckLake", async () => {
    const writer = await openSession();
    const reader = await openSession();

    await expect(countRows(reader, "lake_a")).resolves.toBe(0);
    await writer.query("BEGIN");
    await writer.query(COPY_LAKE_A);
    await writer.query(COPY_LAKE_B);
    await writer.query("COMMIT");
    await expect(countRows(reader, "lake_b")).resolves.toBe(1);

    await expect(countRows(reader, "plain_a")).resolves.toBe(0);
    await writer.query("BEGIN");
    await writer.query(COPY_PLAIN_A);
    await writer.query(COPY_PLAIN_B);
    await writer.query("COMMIT");
    await expect(countRows(reader, "plain_b")).resolves.toBe(1);
  });

  it("reads both DuckLake tables from one statement's snapshot when a commit lands mid-statement", async () => {
    const writer = await openSession();
    const reader = await openSession();

    const committing = new Promise((resolve) => {
      setTimeout(resolve, 300);
    }).then(async () => {
      await writer.query("BEGIN");
      await writer.query(COPY_LAKE_A);
      await writer.query(COPY_LAKE_B);
      await writer.query("COMMIT");
    });
    const [row] = await reader.query<LakeCounts[]>(
      "SELECT (SELECT count(*) FROM fixture.lake_a)::int AS a, pg_sleep(1), (SELECT count(*) FROM fixture.lake_b)::int AS b",
    );
    await committing;

    // The sleep column is ignored: only the two counts carry the snapshot.
    expect(row).toMatchObject({ a: 0, b: 0 });
  });

  it("runs a DuckDB query against a DuckLake table from a pg_cron job", async () => {
    const admin = await openSession(container.admin);
    const [scheduled] = await admin.query<{ jobid: number }[]>(
      "SELECT cron.schedule_in_database($1, '1 seconds', $2, $3, $4, true)::int AS jobid",
      [
        "fixture-lake-count",
        "SELECT count(*) FROM fixture.lake_a",
        container.connection.database,
        container.connection.username,
      ],
    );
    const jobId = scheduled?.jobid ?? Number.NaN;

    try {
      const run = await awaitCronRun(admin, jobId);

      expect(run).toStrictEqual({
        return_message: "1 row",
        status: "succeeded",
      });
    } finally {
      await admin.query("SELECT cron.unschedule($1::bigint)", [jobId]);
    }
  });

  it("times the first DuckDB query on a fresh connection against the second on the same one", async () => {
    await owner.query(COPY_LAKE_A);
    const timings: { first: number; second: number }[] = [];

    for (let run = 0; run < FIRST_USE_RUNS; run++) {
      const session = await openSession();

      const firstStart = performance.now();
      const first = await session.query<{ n: number }[]>(
        "SELECT count(*)::int AS n FROM fixture.lake_a",
      );
      const firstMs = performance.now() - firstStart;

      const secondStart = performance.now();
      const second = await session.query<{ n: number }[]>(
        "SELECT count(*)::int AS n FROM fixture.lake_a",
      );
      const secondMs = performance.now() - secondStart;

      expect(first).toStrictEqual([{ n: 2 }]);
      expect(second).toStrictEqual([{ n: 2 }]);
      timings.push({ first: firstMs, second: secondMs });
    }

    console.info("first DuckDB query per fresh connection (ms):", timings);
    expect(timings).toHaveLength(FIRST_USE_RUNS);
  });
});
