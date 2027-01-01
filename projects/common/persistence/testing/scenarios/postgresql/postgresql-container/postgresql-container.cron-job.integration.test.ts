import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { postgresDataSourceOptions } from "../../../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import { CRON_LAUNCHER_SETTLE_MILLISECONDS } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.constants";
import {
  pauseCronJob,
  startPostgresContainer,
} from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.utilities";

import type { StartedPostgresContainer } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.types";

// 🧪 Tests

describe(pauseCronJob, () => {
  let container: StartedPostgresContainer;
  let owner: DataSource;
  let admin: DataSource;

  /** Schedules `command` every second, then awaits a `status` run. */
  const startRun = async (
    job: string,
    command: string,
    status: string,
  ): Promise<void> => {
    const { database, username } = container.connection;
    await admin.query<unknown[]>(
      "SELECT cron.schedule_in_database($1, '1 seconds', $2, $3, $4)",
      [job, command, database, username],
    );
    await expect
      .poll(async () => runs(job), { interval: 100, timeout: 10_000 })
      .toMatchObject([{ status }]);
  };

  /** The job's latest run, and whether its backend is still there. */
  const runs = async (job: string): Promise<unknown[]> =>
    admin.query<unknown[]>(
      `SELECT status, job_pid IN (SELECT pid FROM pg_stat_activity) AS alive
       FROM cron.job_run_details JOIN cron.job USING (jobid)
       WHERE jobname = $1 ORDER BY runid DESC LIMIT 1`,
      [job],
    );

  /** Freezes or resumes pg_cron's launcher process. */
  const signalLauncher = async (signal: "CONT" | "STOP"): Promise<void> => {
    const [launcher] = await admin.query<{ pid: number }[]>(
      "SELECT pid FROM pg_stat_activity WHERE backend_type = 'pg_cron launcher'",
    );
    // `cat` reads the copied row, or the pipe can break.
    await admin.query(
      `COPY (SELECT 1) TO PROGRAM 'cat > /dev/null; kill -${signal} ${String(launcher?.pid)}'`,
    );
  };

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    const options = { entities: [], migrations: [] };
    owner = new DataSource(
      postgresDataSourceOptions(container.connection, options),
    );
    admin = new DataSource(
      postgresDataSourceOptions(
        { schema: "public", ...container.admin },
        options,
      ),
    );
    await Promise.all([owner.initialize(), admin.initialize()]);
    // A deferred trigger, so an insert into this table sleeps while it commits.
    await owner.query(
      `CREATE TABLE fixture.slow_commit (id integer);
       CREATE FUNCTION fixture.sleep() RETURNS trigger LANGUAGE plpgsql
         AS 'BEGIN PERFORM pg_sleep(5); RETURN NULL; END';
       CREATE CONSTRAINT TRIGGER sleep AFTER INSERT ON fixture.slow_commit
         DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION fixture.sleep()`,
    );
  });

  afterAll(async () => {
    await Promise.all([owner.destroy(), admin.destroy()]);
    await container.stop();
  });

  it("returns once pg_cron has canceled the run that was executing", async () => {
    await startRun("sleeping", "SELECT pg_sleep(60)", "running");

    await pauseCronJob(container.admin, "sleeping");

    await expect(runs("sleeping")).resolves.toStrictEqual([
      { alive: false, status: "failed" },
    ]);
  });

  it("does not wait for the launcher again when the job is already paused", async () => {
    await startRun("paused", "SELECT pg_sleep(60)", "running");
    await pauseCronJob(container.admin, "paused");
    const start = performance.now();

    await pauseCronJob(container.admin, "paused");

    expect(performance.now() - start).toBeLessThan(
      CRON_LAUNCHER_SETTLE_MILLISECONDS,
    );
  });

  it("waits for a run recorded as succeeded that is still committing", async () => {
    await startRun(
      "committing",
      "INSERT INTO fixture.slow_commit VALUES (1)",
      "succeeded",
    );
    await signalLauncher("STOP");

    try {
      await pauseCronJob(container.admin, "committing");

      await expect(
        owner.query<unknown[]>("SELECT id FROM fixture.slow_commit"),
      ).resolves.toStrictEqual([{ id: 1 }]);
    } finally {
      await signalLauncher("CONT");
    }
  });

  it("throws when a run outlasts the time limit", async () => {
    await startRun("endless", "SELECT pg_sleep(60)", "running");
    await signalLauncher("STOP");

    try {
      await expect(
        pauseCronJob(container.admin, "endless", 3000),
      ).rejects.toThrow("pg_cron job endless still runs after 3000 ms.");
    } finally {
      await signalLauncher("CONT");
    }
  });

  it("throws for a job that is not scheduled", async () => {
    await expect(pauseCronJob(container.admin, "absent")).rejects.toThrow(
      "No pg_cron job is named absent.",
    );
  });
});
