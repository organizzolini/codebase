import { beforeEach, describe, expect, it, vi } from "vitest";

import { postgresEnvironmentKeys } from "@codebase/persistence";
import { overrideEnvironment } from "@codebase/testing";

import type { DataSourceOptions } from "typeorm";

/**
 * Loads TypeORM and the postgres driver once while the file is collected,
 * outside any test's timeout; each test re-evaluates the module warm.
 */
import "./data-source.constants";

type PostgresDataSourceOptions = Extract<
  DataSourceOptions,
  { type: "postgres" }
>;

/** Re-evaluates the data source module against the current environment. */
async function loadDataSourceOptions(): Promise<PostgresDataSourceOptions> {
  vi.resetModules();

  const { databaseDataSource } = await import("./data-source.constants");
  const { options } = databaseDataSource;

  if (options.type !== "postgres") {
    throw new Error("Expected postgres data source options.");
  }

  return options;
}

describe("enumerunt data source", () => {
  beforeEach(() => {
    overrideEnvironment({
      POSTGRES_DB: "postgres",
      POSTGRES_HOST: "admin.internal",
      POSTGRES_PASSWORD: "postgres",
      POSTGRES_PORT: "6000",
      POSTGRES_USER: "postgres",
      ...Object.fromEntries(
        postgresEnvironmentKeys("enumerunt").map((key) => [key, undefined]),
      ),
    });
  });

  it("defaults to enumerunt_development.enumerunt as enumerunt_username", async () => {
    const options = await loadDataSourceOptions();

    expect(options).toMatchObject({
      database: "enumerunt_development",
      host: "localhost",
      password: "enumerunt_password",
      port: 5432,
      schema: "enumerunt",
      type: "postgres",
      username: "enumerunt_username",
    });
  });

  it("reads the ENUMERUNT_POSTGRES_* variables", async () => {
    overrideEnvironment({
      ENUMERUNT_POSTGRES_DATABASE: "enumerunt_testing",
      ENUMERUNT_POSTGRES_HOST: "database.internal",
      ENUMERUNT_POSTGRES_PASSWORD: "custom_password",
      ENUMERUNT_POSTGRES_PORT: "6001",
      ENUMERUNT_POSTGRES_SCHEMA: "enumerunt_custom",
      ENUMERUNT_POSTGRES_USERNAME: "custom_user",
    });

    const options = await loadDataSourceOptions();

    expect(options).toMatchObject({
      database: "enumerunt_testing",
      host: "database.internal",
      password: "custom_password",
      port: 6001,
      schema: "enumerunt_custom",
      username: "custom_user",
    });
  });

  it("never synchronizes or runs migrations", async () => {
    const options = await loadDataSourceOptions();

    expect(options.synchronize).toBe(false);
    expect(options.migrationsRun).toBe(false);
    expect(options.migrations).toStrictEqual(["migrations/*.ts"]);
  });
});
