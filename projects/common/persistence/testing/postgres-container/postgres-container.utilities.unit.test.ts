import { afterEach, describe, expect, it, vi } from "vitest";

import {
  postgresInitializationSql,
  startPostgresContainer,
} from "./postgres-container.utilities";

// 🎭 Mocks

// Every image fails to start, so no Docker is needed to see what was set first.
vi.mock("@testcontainers/postgresql", () => ({
  PostgreSqlContainer: class {
    start = vi.fn().mockRejectedValue(new Error("no Docker in unit tests"));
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
  describe(postgresInitializationSql, () => {
    it("creates the role, database, and schema without extensions", () => {
      expect(postgresInitializationSql(connection)).toBe(
        [
          "CREATE ROLE sempientor_username LOGIN PASSWORD 'sempientor_password';",
          "CREATE DATABASE sempientor_testing OWNER sempientor_username;",
          String.raw`\connect sempientor_testing`,
          "CREATE SCHEMA sempientor AUTHORIZATION sempientor_username;",
          "",
        ].join("\n"),
      );
    });

    it("creates each extension in the schema after the schema exists", () => {
      const sql = postgresInitializationSql(connection, ["vector"]);

      expect(sql).toContain("CREATE EXTENSION vector SCHEMA sempientor;");
      expect(sql.indexOf("CREATE SCHEMA")).toBeLessThan(
        sql.indexOf("CREATE EXTENSION"),
      );
    });

    it("rejects an extension name that is not an identifier", () => {
      expect(() =>
        postgresInitializationSql(connection, ["vector; select 1"]),
      ).toThrow("Invalid extension name");
    });
  });

  describe(startPostgresContainer, () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("pulls the reaper from Google's mirror, so a Docker Hub rate limit cannot fail it", async () => {
      vi.stubEnv("RYUK_CONTAINER_IMAGE", undefined);

      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("Unable to start a Postgres test container");

      expect(process.env["RYUK_CONTAINER_IMAGE"]).toBe(
        "mirror.gcr.io/testcontainers/ryuk:0.14.0",
      );
    });

    it("keeps a reaper image that is already set", async () => {
      vi.stubEnv("RYUK_CONTAINER_IMAGE", "registry.example/ryuk:1.0.0");

      await expect(
        startPostgresContainer({ migrations: [], project: "fixture" }),
      ).rejects.toThrow("Unable to start a Postgres test container");

      expect(process.env["RYUK_CONTAINER_IMAGE"]).toBe(
        "registry.example/ryuk:1.0.0",
      );
    });
  });
});
