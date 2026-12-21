import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";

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
 * The SQL the image runs on first start: the role, database, and schema the
 * local Docker init creates, plus each project extension. With `analytical`,
 * also the DuckLake extensions and role grant, and pg_cron in the cron database,
 * as Compose does for an opted-in project.
 */
export function postgresInitializationSql(
  connection: PostgresConnection,
  {
    analytical = false,
    extensions = [],
  }: {
    readonly analytical?: boolean;
    readonly extensions?: readonly string[];
  } = {},
): string {
  const analyticalSql = analytical
    ? [
        "CREATE EXTENSION pg_duckdb;",
        "CREATE EXTENSION pg_ducklake;",
        `GRANT ducklake_superuser TO ${connection.username};`,
        String.raw`\connect postgres`,
        "CREATE EXTENSION pg_cron;",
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
  const settings = analyticalSettingFlags(
    await readFile(ANALYTICAL_SETTINGS_URL, "utf8"),
  );
  const container = await new PostgreSqlContainer(POSTGRES_CONTAINER_IMAGE)
    .withCommand(["postgres", ...settings])
    .withEnvironment({
      POSTGRES_INITDB_ARGS: "--locale-provider=builtin --locale=C.UTF-8",
    })
    .withCopyContentToContainer([
      {
        content: postgresInitializationSql(
          { ...layout, database },
          { analytical, extensions },
        ),
        target: POSTGRES_CONTAINER_INITIALIZATION_PATH,
      },
    ])
    .start();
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
      database: "postgres",
      host: connection.host,
      password: container.getPassword(),
      port: connection.port,
      username: container.getUsername(),
    },
    connection,
    environment: postgresEnvironment({ connection, project }),
    stop: async (): Promise<void> => {
      await container.stop();
    },
  };
}

// 🔏 Private Functions

/**
 * Fails with the build command when the image is not on this machine, since
 * Testcontainers would otherwise try, and fail, to pull a name no registry has.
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
