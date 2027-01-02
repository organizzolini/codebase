import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { DataSource } from "typeorm";

import { MigrationFailedError } from "../../postgresql.constants";
import {
  postgresConnection,
  postgresDataSourceOptions,
  postgresEnvironment,
  runMigrationsLocked,
} from "../postgresql-connection/postgresql-connection.utilities";

import {
  ANALYTICAL_SETTINGS_URL,
  CRON_LAUNCHER_SETTLE_MILLISECONDS,
  CRON_PAUSE_TIMEOUT_MILLISECONDS,
  POSTGRES_CONTAINER_IMAGE,
  POSTGRES_CONTAINER_INITIALIZATION_PATH,
  POSTGRES_DOCKER_FOLDER_URL,
  PUBLISHED_POSTGRES_IMAGE_PREFIX,
  REAPER_CONTAINER_IMAGE,
} from "./postgresql-container.constants";

import type { PostgresConnection } from "../../postgresql.types";
import type {
  PostgresContainerOptions,
  StartedPostgresContainer,
} from "./postgresql-container.types";

// 🌎 Public Functions

/**
 * The `-c name=value` flags for each setting in the analytical settings file,
 * the same ones Compose passes: comments and quotes dropped, one per line.
 */
export function analyticalSettingFlags(settings: string): string[] {
  return settings.split("\n").flatMap((line) => {
    const setting = line.replace(/#.*$/, "").replaceAll("'", "").trim();
    if (setting === "") return [];
    const [name = "", ...value] = setting.split("=");
    return ["-c", `${name.trim()}=${value.join("=").trim()}`];
  });
}

/**
 * One named setting from the analytical settings file, unquoted and parsed like
 * the flags, or `undefined` when unset.
 */
export function analyticalSettingValue(
  settings: string,
  name: string,
): string | undefined {
  for (const line of settings.split("\n")) {
    const setting = line.replace(/#.*$/, "").replaceAll("'", "").trim();
    const [key = "", ...value] = setting.split("=");
    if (key.trim() === name && value.length > 0) {
      return value.join("=").trim();
    }
  }
  return undefined;
}

/**
 * Pauses a pg_cron job, which cancels its current run, and waits until none is
 * left, so a test can run the job's command itself.
 */
export async function pauseCronJob(
  admin: StartedPostgresContainer["admin"],
  jobName: string,
  timeoutMilliseconds = CRON_PAUSE_TIMEOUT_MILLISECONDS,
): Promise<void> {
  const deadline = Date.now() + timeoutMilliseconds;
  const dataSource = new DataSource(
    postgresDataSourceOptions(
      { schema: "public", ...admin },
      { entities: [], migrations: [] },
    ),
  );
  await dataSource.initialize();

  try {
    const paused = await dataSource.query<{ active: boolean }[]>(
      "SELECT active, cron.alter_job(jobid, active := false) FROM cron.job WHERE jobname = $1",
      [jobName],
    );
    if (paused.length === 0) {
      throw new Error(`No pg_cron job is named ${jobName}.`);
    }
    // The launcher may still start one run before it reads the pause, which it
    // has when an earlier call paused the job.
    if (paused.some(({ active }) => active)) {
      await sleep(CRON_LAUNCHER_SETTLE_MILLISECONDS);
    }
    await waitForRuns(dataSource, jobName, { deadline, timeoutMilliseconds });
  } finally {
    await dataSource.destroy();
  }
}

/**
 * First-start SQL: the local Docker init's role, database, and schema, plus
 * DuckLake, extensions and the right to schedule pg_cron jobs.
 */
export function postgresInitializationSql(
  connection: PostgresConnection,
  {
    cronDatabase,
    extensions = [],
  }: {
    /** The database pg_cron lives in, from `cron.database_name`. */
    readonly cronDatabase: string;
    readonly extensions?: readonly string[];
  },
): string {
  return [
    `CREATE ROLE ${connection.username} LOGIN PASSWORD '${connection.password}';`,
    `CREATE DATABASE ${connection.database} OWNER ${connection.username};`,
    String.raw`\connect ${connection.database}`,
    `CREATE SCHEMA ${connection.schema} AUTHORIZATION ${connection.username};`,
    ...extensions.map((extension) => {
      if (!/^[a-z][a-z0-9_]*$/.test(extension)) {
        throw new Error(`Invalid extension name: ${extension}`);
      }
      return `CREATE EXTENSION ${extension} SCHEMA ${connection.schema};`;
    }),
    "CREATE EXTENSION pg_duckdb;",
    "CREATE EXTENSION pg_ducklake;",
    `GRANT ducklake_superuser TO ${connection.username};`,
    `CREATE DATABASE ${requireIdentifier(cronDatabase, "cronDatabase")};`,
    String.raw`\connect ${cronDatabase}`,
    "CREATE EXTENSION pg_cron;",
    // What a migration needs to schedule its own jobs, and no one else's.
    "CREATE EXTENSION cron_scheduler;",
    `GRANT cron_scheduler TO ${connection.username};`,
    "",
  ].join("\n");
}

/**
 * The image to start: the local build, or else the one CI published for this
 * commit's Docker files, pulled on first use.
 */
export async function resolvePostgresImage(): Promise<string> {
  if (await isImageHeld(POSTGRES_CONTAINER_IMAGE)) {
    return POSTGRES_CONTAINER_IMAGE;
  }

  try {
    const tree = await run("git", [
      "-C",
      fileURLToPath(POSTGRES_DOCKER_FOLDER_URL),
      "rev-parse",
      "HEAD:./",
    ]);
    const published = `${PUBLISHED_POSTGRES_IMAGE_PREFIX}${tree.trim()}`;
    if (!(await isImageHeld(published))) {
      // Named, so another processor's image fails here rather than runs emulated.
      const architecture = process.arch === "x64" ? "amd64" : process.arch;
      await run("docker", [
        "pull",
        "--quiet",
        "--platform",
        `linux/${architecture}`,
        published,
      ]);
    }

    return published;
  } catch (error) {
    throw new Error(
      `Docker image ${POSTGRES_CONTAINER_IMAGE} is not built, and the published one could not be pulled. Run: nx run persistence:postgres-image:build`,
      { cause: error },
    );
  }
}

/**
 * Starts a throwaway analytical Postgres with the local layout and the
 * project's real migrations. Resolves with the role's connection, never the
 * admin login.
 */
export async function startPostgresContainer({
  extensions = [],
  memoryBytes,
  migrations,
  project,
}: PostgresContainerOptions): Promise<StartedPostgresContainer> {
  // Testcontainers reads this before starting its reaper; only Postgres falls back.
  process.env["RYUK_CONTAINER_IMAGE"] ??= REAPER_CONTAINER_IMAGE;
  const image = await resolvePostgresImage();

  const layout = postgresConnection({
    environment: {},
    project,
  });
  const database = `${project}_testing`;
  const { cronDatabase, settings } = readAnalyticalSettings();
  const container = await new PostgreSqlContainer(image)
    // DuckLake's own upkeep rewrites files under a test's ingest and fails it;
    // in production the next scheduled run retries.
    .withCommand([
      "postgres",
      ...settings,
      "-c",
      "ducklake.maintenance_enabled=off",
    ])
    .withEnvironment({
      POSTGRES_INITDB_ARGS: "--locale-provider=builtin --locale=C.UTF-8",
    })
    .withCopyContentToContainer([
      {
        content: postgresInitializationSql(
          { ...layout, database },
          { cronDatabase, extensions },
        ),
        target: POSTGRES_CONTAINER_INITIALIZATION_PATH,
      },
    ])
    .start();
  if (memoryBytes !== undefined) {
    await limitMemory(container.getId(), memoryBytes);
  }
  const connection: PostgresConnection = {
    ...layout,
    database,
    host: container.getHost(),
    port: container.getPort(),
  };

  try {
    await migrate(connection, migrations);
  } catch (error) {
    await container.stop();
    throw error;
  }

  return {
    admin: {
      database: cronDatabase,
      host: connection.host,
      password: container.getPassword(),
      port: connection.port,
      username: container.getUsername(),
    },
    connection,
    environment: postgresEnvironment({ connection, project }),
    id: container.getId(),
    stop: async (): Promise<void> => {
      await container.stop();
    },
  };
}

// 🔏 Private Functions

/** Whether this machine's Docker already holds the image. */
async function isImageHeld(image: string): Promise<boolean> {
  try {
    await run("docker", ["image", "inspect", image]);

    return true;
  } catch {
    return false;
  }
}

/**
 * Caps a started container's memory with no swap, which Testcontainers'
 * `withResourcesQuota` cannot: it leaves as much swap again.
 */
async function limitMemory(id: string, bytes: number): Promise<void> {
  try {
    await run("docker", [
      "update",
      `--memory=${bytes}`,
      `--memory-swap=${bytes}`,
      id,
    ]);
  } catch (error) {
    throw new Error(`Cannot limit container ${id}`, { cause: error });
  }
}

/**
 * Migrates as the project's role, the way an application starts, every pending
 * migration in one transaction; then disconnects. An error names its migration.
 */
async function migrate(
  connection: PostgresConnection,
  migrations: PostgresContainerOptions["migrations"],
): Promise<void> {
  const dataSource = new DataSource(
    postgresDataSourceOptions(connection, { entities: [], migrations }),
  );
  await dataSource.initialize();

  // TypeORM gives the name to its logger alone, never to the error.
  for (const migration of dataSource.migrations) {
    const up = migration.up.bind(migration);
    migration.up = async (runner): Promise<void> => {
      try {
        await up(runner);
      } catch (error) {
        throw new MigrationFailedError(
          `${migration.name ?? migration.constructor.name} failed: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        );
      }
    };
  }

  try {
    await runMigrationsLocked(dataSource);
  } finally {
    await dataSource.destroy();
  }
}

/** The analytical settings as server flags, and the database pg_cron lives in. */
function readAnalyticalSettings(): {
  cronDatabase: string;
  settings: string[];
} {
  // Read from `node:fs`, which suites that mock `node:fs/promises` leave real.
  const text = readFileSync(ANALYTICAL_SETTINGS_URL, "utf8");
  const cronDatabase = analyticalSettingValue(text, "cron.database_name");
  if (cronDatabase === undefined) {
    throw new Error(`${ANALYTICAL_SETTINGS_URL} must set cron.database_name`);
  }
  return { cronDatabase, settings: analyticalSettingFlags(text) };
}

/** Returns the name when it is a plain lowercase identifier, which SQL can take unquoted. */
function requireIdentifier(value: string, option: string): string {
  if (!/^[a-z][a-z0-9_]*$/.test(value)) {
    throw new Error(`Invalid ${option}: ${value}`);
  }
  return value;
}

/** Runs a command and resolves with what it printed. */
async function run(
  file: string,
  commandArguments: readonly string[],
): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(file, commandArguments, (error, stdout) => {
      if (error) {
        reject(new Error(`${file} failed: ${error.message}`, { cause: error }));
      } else {
        resolve(stdout);
      }
    });
  });
}

/** Waits until no run of the job is executing or committing. */
async function waitForRuns(
  dataSource: DataSource,
  jobName: string,
  {
    deadline,
    timeoutMilliseconds,
  }: { deadline: number; timeoutMilliseconds: number },
): Promise<void> {
  // A run reads `succeeded` before it commits, so its backend must be gone too.
  const unfinished = async (): Promise<unknown[]> =>
    dataSource.query<unknown[]>(
      `SELECT 1 FROM cron.job_run_details JOIN cron.job USING (jobid)
       WHERE jobname = $1 AND (status IN ('starting', 'running', 'sending', 'connecting')
         OR job_pid IN (SELECT pid FROM pg_stat_activity))`,
      [jobName],
    );
  let left = await unfinished();
  while (left.length > 0) {
    if (Date.now() >= deadline) {
      throw new Error(
        `pg_cron job ${jobName} still runs after ${timeoutMilliseconds} ms.`,
      );
    }
    await sleep(100);
    left = await unfinished();
  }
}
