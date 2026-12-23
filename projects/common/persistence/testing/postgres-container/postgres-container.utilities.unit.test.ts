import { afterEach, describe, expect, it, vi } from "vitest";

import {
  analyticalSettingFlags,
  analyticalSettingValue,
  postgresInitializationSql,
  startPostgresContainer,
} from "./postgres-container.utilities";

// 🎭 Mocks

// Whether `docker image inspect` finds the local image, switched per test.
const docker = vi.hoisted(() => ({ imageBuilt: true }));

// The local image is present unless a test clears the flag, so no Docker is needed.
vi.mock("node:child_process", () => ({
  execFile: vi.fn(
    (
      _file: string,
      _args: readonly string[],
      callback: (error: Error | null) => void,
    ) => {
      callback(docker.imageBuilt ? null : new Error("No such image"));
    },
  ),
}));

// Every container fails to start, so no Docker is needed past the image check.
vi.mock("@testcontainers/postgresql", () => ({
  PostgreSqlContainer: class {
    start = vi.fn().mockRejectedValue(new Error("no Docker in unit tests"));
    withCommand(): this {
      return this;
    }
    withCopyContentToContainer(): this {
      return this;
    }
    withEnvironment(): this {
      return this;
    }
  },
}));

// 🧪 Tests

const connection = {
  database: "sempientor_testing",
  host: "localhost",
  password: "sempientor_password",
  port: 5432,
  schema: "sempientor",
  username: "sempientor_username",
};

describe("postgres-container utilities", () => {
  describe(analyticalSettingFlags, () => {
    it("turns each setting into a -c flag, dropping comments, blank lines, and quotes", () => {
      expect(
        analyticalSettingFlags(
          [
            "# A comment",
            "shared_preload_libraries = 'pg_duckdb,pg_ducklake,pg_cron'",
            "",
            "duckdb.max_memory = 24   # MB",
          ].join("\n"),
        ),
      ).toStrictEqual([
        "-c",
        "shared_preload_libraries=pg_duckdb,pg_ducklake,pg_cron",
        "-c",
        "duckdb.max_memory=24",
      ]);
    });
  });

  describe(analyticalSettingValue, () => {
    it("reads one setting's value, unquoted, and ignores comments", () => {
      const settings = [
        "# cron.database_name = 'wrong'",
        "cron.database_name = 'cron'   # the cron database",
      ].join("\n");

      expect(analyticalSettingValue(settings, "cron.database_name")).toBe(
        "cron",
      );
    });

    it("returns undefined for a setting the file does not name", () => {
      expect(
        analyticalSettingValue("duckdb.threads = 2", "cron.database_name"),
      ).toBeUndefined();
    });
  });

  describe(postgresInitializationSql, () => {
    it("creates the role, database, schema, and scheduling grant without DuckLake by default", () => {
      expect(
        postgresInitializationSql(connection, { cronDatabase: "cron" }),
      ).toBe(
        [
          "CREATE ROLE sempientor_username LOGIN PASSWORD 'sempientor_password';",
          "CREATE DATABASE sempientor_testing OWNER sempientor_username;",
          String.raw`\connect sempientor_testing`,
          "CREATE SCHEMA sempientor AUTHORIZATION sempientor_username;",
          "CREATE DATABASE cron;",
          String.raw`\connect cron`,
          "CREATE EXTENSION pg_cron;",
          "CREATE EXTENSION cron_scheduler;",
          "GRANT cron_scheduler TO sempientor_username;",
          "",
        ].join("\n"),
      );
    });

    it("gives an analytical database pg_duckdb, pg_ducklake, and their grant", () => {
      expect(
        postgresInitializationSql(connection, {
          analytical: true,
          cronDatabase: "cron",
        }),
      ).toBe(
        [
          "CREATE ROLE sempientor_username LOGIN PASSWORD 'sempientor_password';",
          "CREATE DATABASE sempientor_testing OWNER sempientor_username;",
          String.raw`\connect sempientor_testing`,
          "CREATE SCHEMA sempientor AUTHORIZATION sempientor_username;",
          "CREATE EXTENSION pg_duckdb;",
          "CREATE EXTENSION pg_ducklake;",
          "GRANT ducklake_superuser TO sempientor_username;",
          "CREATE DATABASE cron;",
          String.raw`\connect cron`,
          "CREATE EXTENSION pg_cron;",
          "CREATE EXTENSION cron_scheduler;",
          "GRANT cron_scheduler TO sempientor_username;",
          "",
        ].join("\n"),
      );
    });

    it("creates each extension in the schema after the schema exists", () => {
      const sql = postgresInitializationSql(connection, {
        cronDatabase: "cron",
        extensions: ["vector"],
      });

      expect(sql).toContain("CREATE EXTENSION vector SCHEMA sempientor;");
      expect(sql.indexOf("CREATE SCHEMA")).toBeLessThan(
        sql.indexOf("CREATE EXTENSION vector"),
      );
    });

    it("rejects an extension name that is not an identifier", () => {
      expect(() =>
        postgresInitializationSql(connection, {
          cronDatabase: "cron",
          extensions: ["vector; select 1"],
        }),
      ).toThrow("Invalid extension name");
    });
  });

  describe(startPostgresContainer, () => {
    afterEach(() => {
      vi.unstubAllEnvs();
      docker.imageBuilt = true;
    });

    it("pulls the reaper from Google's mirror, so a Docker Hub rate limit cannot fail it", async () => {
      vi.stubEnv("RYUK_CONTAINER_IMAGE", undefined);

      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("no Docker in unit tests");

      expect(process.env["RYUK_CONTAINER_IMAGE"]).toBe(
        "mirror.gcr.io/testcontainers/ryuk:0.14.0",
      );
    });

    it("keeps a reaper image that is already set", async () => {
      vi.stubEnv("RYUK_CONTAINER_IMAGE", "registry.example/ryuk:1.0.0");

      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("no Docker in unit tests");

      expect(process.env["RYUK_CONTAINER_IMAGE"]).toBe(
        "registry.example/ryuk:1.0.0",
      );
    });

    it("names the build command when the local image is not built", async () => {
      docker.imageBuilt = false;

      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("nx run persistence:postgres-image:build");
    });
  });
});
