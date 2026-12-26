import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Network } from "../../../../../testing/fixtures/graphs/generated/network.entities";
import { Station } from "../../../../../testing/fixtures/graphs/generated/station.entities";
import {
  MigrationFailedError,
  PluralSnakeNamingStrategy,
} from "../../postgresql.constants";

import { PostgresqlConnectionService } from "./postgresql-connection.service";

import type { PostgresConnection } from "../../postgresql.types";
import type { EntityManager } from "typeorm";

const CONNECTION: PostgresConnection = {
  database: "fixture_development",
  host: "localhost",
  password: "fixture_password",
  port: 5432,
  schema: "fixture",
  username: "fixture_username",
};

describe(PostgresqlConnectionService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PostgresqlConnectionService);

    expect(instance).toBeInstanceOf(PostgresqlConnectionService);
  });

  it("reads a project's connection from its prefixed variables", async () => {
    const { instance } = await buildTestingModule(PostgresqlConnectionService);

    expect(
      instance.connection({
        environment: {
          FIXTURE_POSTGRES_HOST: "database.internal",
          POSTGRES_HOST: "ignored.internal",
        },
        project: "fixture",
      }),
    ).toMatchObject({
      database: "fixture_development",
      host: "database.internal",
      schema: "fixture",
      username: "fixture_username",
    });
  });

  it("reads a project's connection through a variable reader callback", async () => {
    const { instance } = await buildTestingModule(PostgresqlConnectionService);
    const values: Record<string, unknown> = {
      FIXTURE_POSTGRES_DATABASE: "fixture_testing",
      FIXTURE_POSTGRES_PORT: "15432",
      POSTGRES_DB: "postgres",
    };

    expect(
      instance.readConnection("fixture", (key) => values[key]),
    ).toMatchObject({
      database: "fixture_testing",
      port: 15_432,
      schema: "fixture",
    });
  });

  it("builds TypeORM module options with generated graph entities and migration retry guard", async () => {
    const { instance } = await buildTestingModule(PostgresqlConnectionService);

    const options = instance.typeOrmOptions(CONNECTION, {
      entities: [Network, Station],
      project: "fixture",
    });

    expect(options.namingStrategy).toBeInstanceOf(PluralSnakeNamingStrategy);
    expect(options.entities).toHaveLength(3);
    expect(options).toMatchObject({
      database: "fixture_development",
      extra: { options: "-c search_path=fixture" },
      migrations: [],
      migrationsRun: false,
      synchronize: false,
    });
    expect(options.toRetry?.(new Error("connection refused"))).toBe(true);
    expect(options.toRetry?.(new MigrationFailedError("failed"))).toBe(false);
  });

  it("preserves non-array entity maps and explicit migrations in TypeORM options", async () => {
    const { instance } = await buildTestingModule(PostgresqlConnectionService);
    const entities = { Network, Station };

    const options = instance.typeOrmOptions(CONNECTION, {
      entities,
      migrations: ["migrations/*.ts"],
      project: "fixture",
    });

    expect(options.entities).toBe(entities);
    expect(options.migrations).toStrictEqual(["migrations/*.ts"]);
  });

  describe("refreshMaterializedViews", () => {
    it("refreshes each view concurrently, by its escaped table path, in order", async () => {
      expect.hasAssertions();

      const query = vi
        .fn<(sql: string) => Promise<unknown[]>>()
        .mockResolvedValue([]);
      const manager = createMock<EntityManager>({
        dataSource: {
          driver: { escape: (part: string) => `"${part}"` },
          getMetadata: (view: string) => ({ tablePath: `sample.${view}` }),
        },
        query,
      });

      const { instance } = await buildTestingModule(
        PostgresqlConnectionService,
      );

      await instance.refreshMaterializedViews(manager, ["one", "two"]);

      expect(query.mock.calls).toStrictEqual([
        ['refresh materialized view concurrently "sample"."one"'],
        ['refresh materialized view concurrently "sample"."two"'],
      ]);
    });
  });
});
