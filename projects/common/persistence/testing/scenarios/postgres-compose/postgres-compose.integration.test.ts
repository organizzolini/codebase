import { readFileSync } from "node:fs";

import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { parse } from "yaml";
import { z } from "zod";

import {
  postgresConnection,
  postgresDataSourceOptions,
} from "../../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import {
  ANALYTICAL_SETTINGS_URL,
  REAPER_CONTAINER_IMAGE,
} from "../../postgres-container/postgres-container.constants";
import {
  analyticalSettingFlags,
  resolvePostgresImage,
} from "../../postgres-container/postgres-container.utilities";

import type { PostgresConnection } from "../../../src/modules/postgresql/postgresql.types";
import type { StartedPostgreSqlContainer } from "@testcontainers/postgresql";

// 🔐 Private Constants

/** What a new local volume takes from the Compose file. */
const composeSchema = z.object({
  configs: z.object({
    "postgres-databases": z.object({ content: z.string() }),
  }),
  services: z.object({
    postgres: z.object({ environment: z.record(z.string(), z.string()) }),
  }),
});

/** The local Docker Compose file. */
const COMPOSE_URL = new URL(
  "../../../infrastructure/docker/docker-compose.yml",
  import.meta.url,
);

// 🧩 Helpers

/** Opens a connection as a project's own role. */
async function openDataSource(
  connection: PostgresConnection,
): Promise<DataSource> {
  const dataSource = new DataSource(
    postgresDataSourceOptions(connection, { entities: [], migrations: [] }),
  );
  await dataSource.initialize();
  return dataSource;
}

// 🧪 Tests

describe("compose init script", () => {
  let container: StartedPostgreSqlContainer;
  let connection: PostgresConnection;
  let script: string;

  beforeAll(async () => {
    process.env["RYUK_CONTAINER_IMAGE"] ??= REAPER_CONTAINER_IMAGE;
    const compose = composeSchema.parse(
      parse(readFileSync(COMPOSE_URL, "utf8")),
    );
    script = compose.configs["postgres-databases"].content;
    container = await new PostgreSqlContainer(await resolvePostgresImage())
      .withCommand([
        "postgres",
        ...analyticalSettingFlags(
          readFileSync(ANALYTICAL_SETTINGS_URL, "utf8"),
        ),
      ])
      .withEnvironment(compose.services.postgres.environment)
      .withCopyContentToContainer([
        {
          // Compose turns each `$$` into the `$` the shell reads.
          content: script.replaceAll("$$", () => "$"),
          mode: 0o555,
          target: "/docker-entrypoint-initdb.d/databases.sh",
        },
      ])
      .start();
    connection = {
      ...postgresConnection({ environment: {}, project: "lexico" }),
      host: container.getHost(),
      port: container.getPort(),
    };
  });

  afterAll(async () => {
    await container.stop();
  });

  it("leaves Compose no variable to interpolate", () => {
    expect(script.replaceAll("$$", "")).not.toMatch(/\$[\w{]/u);
  });

  it("lets Lexico's role create, fill, and read a DuckLake table in its own database", async () => {
    const dataSource = await openDataSource(connection);

    try {
      await dataSource.query(
        "CREATE TABLE lexico.sample (id integer, name text) USING ducklake",
      );
      await dataSource.query(
        "INSERT INTO lexico.sample (id, name) VALUES (1, 'amo'), (2, 'arma')",
      );

      await expect(
        dataSource.query<{ id: number; name: string }[]>(
          "SELECT id, name FROM lexico.sample ORDER BY id",
        ),
      ).resolves.toStrictEqual([
        { id: 1, name: "amo" },
        { id: 2, name: "arma" },
      ]);
    } finally {
      await dataSource.destroy();
    }
  });

  it("lets Lexico's role schedule its own pg_cron job", async () => {
    const dataSource = await openDataSource({
      ...connection,
      database: "cron",
    });

    try {
      await expect(
        dataSource.query<{ scheduled: boolean }[]>(
          "SELECT cron.schedule_in_database('sample', '0 0 * * *', 'SELECT 1', 'lexico_development') > 0 AS scheduled",
        ),
      ).resolves.toStrictEqual([{ scheduled: true }]);
    } finally {
      await dataSource.destroy();
    }
  });

  it("adds a project with DuckLake to a volume that already has the cron database", async () => {
    const result = await container.exec([
      "sh",
      "-c",
      "POSTGRES_PROJECTS=sample sh /docker-entrypoint-initdb.d/databases.sh",
    ]);

    expect(result).toMatchObject({ exitCode: 0 });

    const dataSource = await openDataSource({
      ...connection,
      database: "cron",
    });

    try {
      await expect(
        dataSource.query<{ granted: boolean }[]>(
          "SELECT has_schema_privilege('sample_username', 'cron', 'usage') AS granted",
        ),
      ).resolves.toStrictEqual([{ granted: true }]);
    } finally {
      await dataSource.destroy();
    }

    const sample = await openDataSource({
      ...connection,
      database: "sample_development",
    });

    try {
      await expect(
        sample.query<{ extension: string }[]>(
          "SELECT extname AS extension FROM pg_extension WHERE extname IN ('pg_duckdb', 'pg_ducklake') ORDER BY extname",
        ),
      ).resolves.toStrictEqual([
        { extension: "pg_duckdb" },
        { extension: "pg_ducklake" },
      ]);
      await expect(
        sample.query<{ member: boolean }[]>(
          "SELECT pg_has_role('sample_username', 'ducklake_superuser', 'member') AS member",
        ),
      ).resolves.toStrictEqual([{ member: true }]);
    } finally {
      await sample.destroy();
    }
  });

  it("recreates one project's database, and no other", async () => {
    for (const project of ["enumerrans", "caelundas"]) {
      const dataSource = await openDataSource({
        ...postgresConnection({ environment: {}, project }),
        host: connection.host,
        port: connection.port,
      });
      try {
        await dataSource.query(`CREATE TABLE ${project}.kept (id integer)`);
      } finally {
        await dataSource.destroy();
      }
    }

    const result = await container.exec([
      "sh",
      "-c",
      "POSTGRES_PROJECTS=enumerrans POSTGRES_RECREATE=true sh /docker-entrypoint-initdb.d/databases.sh",
    ]);

    expect(result).toMatchObject({ exitCode: 0 });

    const tables: Record<string, unknown> = {};
    for (const project of ["enumerrans", "caelundas"]) {
      const dataSource = await openDataSource({
        ...postgresConnection({ environment: {}, project }),
        host: connection.host,
        port: connection.port,
      });
      try {
        tables[project] = await dataSource.query(
          `SELECT to_regclass('${project}.kept') IS NOT NULL AS kept, count(*)::integer AS extensions FROM pg_extension WHERE extname IN ('pg_duckdb', 'pg_ducklake')`,
        );
      } finally {
        await dataSource.destroy();
      }
    }

    expect(tables).toStrictEqual({
      caelundas: [{ extensions: 2, kept: true }],
      enumerrans: [{ extensions: 2, kept: false }],
    });
  });

  it("refuses a server without the extensions preloaded, before dropping anything", async () => {
    const stale = await new PostgreSqlContainer(await resolvePostgresImage())
      .withEnvironment({ POSTGRES_PROJECTS: "", POSTGRES_USER: "postgres" })
      .withCopyContentToContainer([
        {
          content: script.replaceAll("$$", () => "$"),
          mode: 0o555,
          target: "/databases.sh",
        },
      ])
      .start();

    try {
      const result = await stale.exec([
        "sh",
        "-c",
        `psql -U "$POSTGRES_USER" -c "CREATE DATABASE lexico_development" && export POSTGRES_PROJECTS=lexico POSTGRES_RECREATE=true; sh /databases.sh; code=$?; psql -U "$POSTGRES_USER" -d lexico_development -tAc "SELECT 'still here'"; exit $code`,
      ]);

      expect(result).toMatchObject({ exitCode: 1 });
      expect(result.output).toContain("--force-recreate");
      expect(result.output).toContain("still here");
    } finally {
      await stale.stop();
    }
  });

  it("repairs a cron database left without pg_cron", async () => {
    const result = await container.exec([
      "sh",
      "-c",
      `psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname cron -c 'DROP EXTENSION pg_cron CASCADE' && POSTGRES_PROJECTS= sh /docker-entrypoint-initdb.d/databases.sh`,
    ]);

    expect(result).toMatchObject({ exitCode: 0 });

    const dataSource = await openDataSource({
      ...connection,
      database: "cron",
    });

    try {
      await expect(
        dataSource.query<{ installed: boolean }[]>(
          "SELECT count(*) = 1 AS installed FROM pg_extension WHERE extname = 'pg_cron'",
        ),
      ).resolves.toStrictEqual([{ installed: true }]);
    } finally {
      await dataSource.destroy();
    }
  });
});
