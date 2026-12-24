import { afterEach, describe, expect, it, vi } from "vitest";

import {
  analyticalSettingFlags,
  analyticalSettingValue,
  postgresInitializationSql,
  startPostgresContainer,
} from "./postgres-container.utilities";

// 🎭 Mocks

// The images Docker holds and can pull, set per test, and what was asked of it.
const docker = vi.hoisted(() => ({
  commands: [] as string[],
  held: ["persistence-postgres:local"],
  published: [] as string[],
  started: [] as string[],
}));

// Answers for Git and Docker, so neither is needed.
vi.mock("node:child_process", () => ({
  execFile: vi.fn(
    (
      file: string,
      commandArguments: readonly string[],
      callback: (error: Error | null, stdout: string) => void,
    ) => {
      docker.commands.push([file, ...commandArguments].join(" "));
      const image = commandArguments.at(-1) ?? "";
      const images =
        commandArguments[0] === "pull" ? docker.published : docker.held;
      if (file === "git") callback(null, "0a1b2c\n");
      else if (images.includes(image)) callback(null, "");
      else callback(new Error(`denied: ${image}`), "");
    },
  ),
}));

// Every container fails to start, so no Docker is needed past the image check.
vi.mock("@testcontainers/postgresql", () => ({
  PostgreSqlContainer: class {
    constructor(image: string) {
      docker.started.push(image);
    }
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

const PUBLISHED = "ghcr.io/organizzolini/persistence:postgres-0a1b2c";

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
      docker.commands = [];
      docker.held = ["persistence-postgres:local"];
      docker.published = [];
      docker.started = [];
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

    it("starts the local image when it is built, and pulls nothing", async () => {
      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("no Docker in unit tests");

      expect(docker.started).toStrictEqual(["persistence-postgres:local"]);
      expect(docker.commands).toStrictEqual([
        "docker image inspect persistence-postgres:local",
      ]);
    });

    it("starts the published image a previous test pulled", async () => {
      docker.held = [PUBLISHED];

      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("no Docker in unit tests");

      expect(docker.started).toStrictEqual([PUBLISHED]);
      expect(docker.commands.at(-1)).toBe(`docker image inspect ${PUBLISHED}`);
    });

    it("pulls the image published for this checkout's Docker files, for this processor", async () => {
      docker.held = [];
      docker.published = [PUBLISHED];
      const architecture = process.arch === "x64" ? "amd64" : process.arch;

      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("no Docker in unit tests");

      expect(docker.started).toStrictEqual([PUBLISHED]);
      expect(docker.commands.at(-1)).toBe(
        `docker pull --quiet --platform linux/${architecture} ${PUBLISHED}`,
      );
    });

    it("names the build command when there is no image to start or pull", async () => {
      docker.held = [];

      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("nx run persistence:postgres-image:build");

      expect(docker.started).toStrictEqual([]);
    });
  });
});
