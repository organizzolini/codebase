import { randomUUID } from "node:crypto";
import path from "node:path";

import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { DataSource } from "typeorm";

import {
  postgresConnection,
  postgresDataSourceOptions,
  postgresEnvironment,
} from "../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";

import {
  builtDockerfileImages,
  POSTGRES_CONTAINER_IMAGES,
  POSTGRES_CONTAINER_INITIALIZATION_PATH,
  REAPER_CONTAINER_IMAGE,
} from "./postgres-container.constants";

import type { PostgresConnection } from "../../src/modules/postgresql/postgresql.types";
import type {
  PostgresContainerOptions,
  StartedPostgresContainer,
} from "./postgres-container.types";
import type { StartedPostgreSqlContainer } from "@testcontainers/postgresql";

// 🌎 Public Functions

/**
 * Builds the Dockerfile on `base` once per process and base, so concurrent callers
 * share one build; a rejected build is retried.
 */
export async function buildDockerfileImage(
  dockerfile: string,
  base: string,
): Promise<string> {
  const key = JSON.stringify([dockerfile, base]);
  let image = builtDockerfileImages.get(key);

  if (image === undefined) {
    // Named uniquely: Testcontainers removes a built image when the process exits.
    const name = `localhost/${randomUUID()}:latest`;
    image = PostgreSqlContainer.fromDockerfile(
      path.dirname(dockerfile),
      path.basename(dockerfile),
    )
      .withBuildArgs({ BASE_IMAGE: base })
      .build(name)
      .then(
        () => name,
        (error: unknown) => {
          builtDockerfileImages.delete(key);
          throw error;
        },
      );
    builtDockerfileImages.set(key, image);
  }

  return image;
}

/**
 * The SQL the image runs on first start: the role, database, and schema the
 * local Docker init creates, plus each extension.
 */
export function postgresInitializationSql(
  connection: PostgresConnection,
  extensions: readonly string[] = [],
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
    "",
  ].join("\n");
}

/**
 * Starts a throwaway Postgres 18 with the local layout and the project's real
 * migrations. Resolves with the role's connection, never the admin login.
 */
export async function startPostgresContainer({
  dockerfile,
  extensions = [],
  images = POSTGRES_CONTAINER_IMAGES,
  migrations,
  project,
}: PostgresContainerOptions): Promise<StartedPostgresContainer> {
  // Testcontainers reads this before starting its reaper; only Postgres falls back.
  process.env["RYUK_CONTAINER_IMAGE"] ??= REAPER_CONTAINER_IMAGE;

  const layout = postgresConnection({
    environment: {},
    project,
  });
  const database = `${project}_testing`;
  const container = await startFirstAvailableImage(
    dockerfile === undefined
      ? images
      : [await buildFirstAvailableImage(dockerfile, images)],
    { ...layout, database },
    extensions,
  );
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
    connection,
    environment: postgresEnvironment({ connection, project }),
    stop: async (): Promise<void> => {
      await container.stop();
    },
  };
}

// 🔏 Private Functions

/**
 * Builds the Dockerfile from the first base in `bases` that builds, so a
 * Docker Hub failure falls through to the mirror.
 */
async function buildFirstAvailableImage(
  dockerfile: string,
  bases: readonly string[],
): Promise<string> {
  const failures: string[] = [];
  const errors: unknown[] = [];

  for (const base of bases) {
    try {
      return await buildDockerfileImage(dockerfile, base);
    } catch (error) {
      failures.push(`${base}: ${String(error)}`);
      errors.push(error);
    }
  }

  throw new Error(
    `Unable to build a Postgres test image. ${failures.join("; ")}`,
    { cause: new AggregateError(errors, "Every base failed to build.") },
  );
}

/**
 * Starts the first image that will start, so a Docker Hub rate limit falls
 * through to the mirror rather than failing the suite.
 */
async function startFirstAvailableImage(
  images: readonly string[],
  layout: PostgresConnection,
  extensions: readonly string[],
): Promise<StartedPostgreSqlContainer> {
  const initializationSql = postgresInitializationSql(layout, extensions);
  const failures: string[] = [];

  for (const image of images) {
    try {
      return await new PostgreSqlContainer(image)
        .withEnvironment({
          POSTGRES_INITDB_ARGS: "--locale-provider=builtin --locale=C.UTF-8",
        })
        .withCopyContentToContainer([
          {
            content: initializationSql,
            target: POSTGRES_CONTAINER_INITIALIZATION_PATH,
          },
        ])
        .start();
    } catch (error) {
      failures.push(`${image}: ${String(error)}`);
    }
  }

  throw new Error(
    `Unable to start a Postgres test container. ${failures.join("; ")}`,
  );
}
