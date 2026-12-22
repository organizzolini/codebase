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

describe("enumerrans data source", () => {
  beforeEach(() => {
    overrideEnvironment({
      POSTGRES_DB: "postgres",
      POSTGRES_HOST: "admin.internal",
      POSTGRES_PASSWORD: "postgres",
      POSTGRES_PORT: "6000",
      POSTGRES_USER: "postgres",
      ...Object.fromEntries(
        postgresEnvironmentKeys("enumerrans").map((key) => [key, undefined]),
      ),
    });
  });

  it("defaults to enumerrans_development.enumerrans as enumerrans_username", async () => {
    const options = await loadDataSourceOptions();

    expect(options).toMatchObject({
      database: "enumerrans_development",
      host: "localhost",
      password: "enumerrans_password",
      port: 5432,
      schema: "enumerrans",
      type: "postgres",
      username: "enumerrans_username",
    });
  });

  it("reads the ENUMERRANS_POSTGRES_* variables", async () => {
    overrideEnvironment({
      ENUMERRANS_POSTGRES_DATABASE: "enumerrans_testing",
      ENUMERRANS_POSTGRES_HOST: "database.internal",
      ENUMERRANS_POSTGRES_PASSWORD: "custom_password",
      ENUMERRANS_POSTGRES_PORT: "6001",
      ENUMERRANS_POSTGRES_SCHEMA: "enumerrans_custom",
      ENUMERRANS_POSTGRES_USERNAME: "custom_user",
    });

    const options = await loadDataSourceOptions();

    expect(options).toMatchObject({
      database: "enumerrans_testing",
      host: "database.internal",
      password: "custom_password",
      port: 6001,
      schema: "enumerrans_custom",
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
