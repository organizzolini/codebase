import { beforeEach, describe, expect, it, vi } from "vitest";

import { postgresEnvironmentKeys } from "@codebase/persistence";
import { overrideEnvironment } from "@codebase/testing";

import type { DataSourceOptions } from "typeorm";

/**
 * Loads TypeORM, the postgres driver, and every entity once while the file is
 * collected, outside any test's timeout. Each test still re-evaluates the
 * module after `vi.resetModules()`.
 */
import "../../data-source.constants";

type PostgresDataSourceOptions = Extract<
  DataSourceOptions,
  { type: "postgres" }
>;

/** Re-evaluates the data source module against the current environment. */
async function loadDataSourceOptions(): Promise<PostgresDataSourceOptions> {
  vi.resetModules();

  const { databaseDataSource } = await import("../../data-source.constants");
  const { options } = databaseDataSource;

  if (options.type !== "postgres") {
    throw new Error("Expected postgres data source options.");
  }

  return options;
}

describe("affirmancy data source", () => {
  beforeEach(() => {
    overrideEnvironment(
      Object.fromEntries(
        postgresEnvironmentKeys("affirmancy").map((key) => [key, undefined]),
      ),
    );
  });

  it("reads the AFFIRMANCY_POSTGRES_* variables", async () => {
    overrideEnvironment({
      AFFIRMANCY_POSTGRES_DATABASE: "affirmancy_testing",
      AFFIRMANCY_POSTGRES_HOST: "database.internal",
      AFFIRMANCY_POSTGRES_PASSWORD: "custom_password",
      AFFIRMANCY_POSTGRES_PORT: "6001",
      AFFIRMANCY_POSTGRES_SCHEMA: "affirmancy_custom",
      AFFIRMANCY_POSTGRES_USERNAME: "custom_user",
    });

    const options = await loadDataSourceOptions();

    expect(options).toMatchObject({
      database: "affirmancy_testing",
      host: "database.internal",
      password: "custom_password",
      port: 6001,
      schema: "affirmancy_custom",
      type: "postgres",
      username: "custom_user",
    });
  });

  it("never synchronizes or runs migrations, and reads migrations from the migrations folder", async () => {
    const options = await loadDataSourceOptions();

    expect(options.synchronize).toBe(false);
    expect(options.migrationsRun).toBe(false);
    expect(options.migrations).toStrictEqual(["migrations/*.ts"]);
  });
});
