import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";

import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { DataSource } from "typeorm";

import {
  postgresConnection,
  postgresDataSourceOptions,
  postgresEnvironment,
} from "../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";

import {
  ANALYTICAL_SETTINGS_URL,
  POSTGRES_CONTAINER_IMAGE,
  POSTGRES_CONTAINER_INITIALIZATION_PATH,
  REAPER_CONTAINER_IMAGE,
} from "./postgres-container.constants";

import type { PostgresConnection } from "../../src/modules/postgresql/postgresql.types";
import type {
  PostgresContainerOptions,
  StartedPostgresContainer,
} from "./postgres-container.types";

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
 * First-start SQL: the local Docker init's role, database, and schema, plus
 * extensions. `analytical` adds DuckLake and pg_cron, as Compose does.
 */
export function postgresInitializationSql(
  connection: PostgresConnection,
  {
    analytical = false,
    cronDatabase,
    extensions = [],
  }: {
    readonly analytical?: boolean;
    /** The database pg_cron lives in, from `cron.database_name`. */
    readonly cronDatabase?: string;
    readonly extensions?: readonly string[];
  } = {},
): string {
  const analyticalSql = analytical
    ? [
        "CREATE EXTENSION pg_duckdb;",
        "CREATE EXTENSION pg_ducklake;",
        `GRANT ducklake_superuser TO ${connection.username};`,
        `CREATE DATABASE ${requireIdentifier(cronDatabase, "cronDatabase")};`,
        String.raw`\connect ${cronDatabase}`,
        "CREATE EXTENSION pg_cron;",
        // What a migration needs to schedule its own jobs, and no one else's.
        `GRANT USAGE ON SCHEMA cron TO ${connection.username};`,
        `GRANT EXECUTE ON FUNCTION cron.schedule_in_database(text, text, text, text, text, boolean) TO ${connection.username};`,
      ]
    : [];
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
    ...analyticalSql,
    "",
  ].join("\n");
}

/**
 * Starts a throwaway analytical Postgres with the local layout and the
 * project's real migrations. Resolves with the role's connection, never the
 * admin login.
 */
export async function startPostgresContainer({
  analytical = false,
  extensions = [],
  memoryBytes,
  migrations,
  project,
}: PostgresContainerOptions): Promise<StartedPostgresContainer> {
  // Testcontainers reads this before starting its reaper; only Postgres falls back.
  process.env["RYUK_CONTAINER_IMAGE"] ??= REAPER_CONTAINER_IMAGE;
  await assertLocalImageBuilt(POSTGRES_CONTAINER_IMAGE);

  const layout = postgresConnection({
    environment: {},
    project,
  });
  const database = `${project}_testing`;
  // Read from `node:fs`, which suites that mock `node:fs/promises` leave real.
  const settingsText = readFileSync(ANALYTICAL_SETTINGS_URL, "utf8");
  const settings = analyticalSettingFlags(settingsText);
  const cronDatabase = analyticalSettingValue(
    settingsText,
    "cron.database_name",
  );
  if (cronDatabase === undefined) {
    throw new Error(`${ANALYTICAL_SETTINGS_URL} must set cron.database_name`);
  }
  const container = await new PostgreSqlContainer(POSTGRES_CONTAINER_IMAGE)
    .withCommand(["postgres", ...settings])
    .withEnvironment({
      POSTGRES_INITDB_ARGS: "--locale-provider=builtin --locale=C.UTF-8",
    })
    .withCopyContentToContainer([
      {
        content: postgresInitializationSql(
          { ...layout, database },
          { analytical, cronDatabase, extensions },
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

  // 🎯 Migrated as the project's role, then disconnected; inline rather
  // than a helper so a suite's call stack stays within the depth limit.
  const dataSource = new DataSource(
    postgresDataSourceOptions(connection, { entities: [], migrations }),
  );

  try {
    await dataSource.initialize();

    try {
      await dataSource.runMigrations({ transaction: "each" });
    } finally {
      await dataSource.destroy();
    }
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

/**
 * Fails with the build command when the image is missing, since Testcontainers
 * would try to pull an unpublished name.
 */
async function assertLocalImageBuilt(image: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    execFile("docker", ["image", "inspect", image], (error) => {
      if (error) {
        reject(
          new Error(
            `Docker image ${image} is not built. Run: nx run persistence:postgres-image:build`,
          ),
        );
      } else {
        resolve();
      }
    });
  });
}

/**
 * Caps a started container's memory with no swap, which Testcontainers'
 * `withResourcesQuota` cannot: it leaves as much swap again.
 */
async function limitMemory(id: string, bytes: number): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    execFile(
      "docker",
      ["update", `--memory=${bytes}`, `--memory-swap=${bytes}`, id],
      (error) => {
        if (error) {
          reject(new Error(`Cannot limit container ${id}`, { cause: error }));
        } else {
          resolve();
        }
      },
    );
  });
}

/** Returns the name when it is a plain lowercase identifier, which SQL can take unquoted. */
function requireIdentifier(value: string | undefined, option: string): string {
  if (value === undefined || !/^[a-z][a-z0-9_]*$/.test(value)) {
    throw new Error(`Invalid ${option}: ${value}`);
  }
  return value;
}
