import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  LEXICO_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

// 🧪 Tests

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/**
 * Boots `DatabaseModule` against an empty Postgres container, as a first
 * deployment does.
 */
describe(DatabaseModule, () => {
  let database: DatabaseTestingModule;

  const appliedMigrations = async (source: DataSource): Promise<string[]> => {
    const rows = await source.query<{ name: string }[]>(
      "select name from migrations order by id",
    );
    return rows.map(({ name }) => name);
  };

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      // The container starts empty, so only the module can create the tables.
      migrations: [],
      project: "lexico",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("creates the tables of an empty database as the project's role", async () => {
    expect.hasAssertions();

    await expect(appliedMigrations(database.dataSource)).resolves.toStrictEqual(
      LEXICO_DATABASE_MIGRATIONS.map(({ name }) => name),
    );
    await expect(
      database.dataSource.query<{ name: string }[]>(
        "select current_user as name",
      ),
    ).resolves.toStrictEqual([{ name: "lexico_username" }]);

    for (const entity of DATABASE_ENTITIES) {
      await expect(database.repository(entity).count()).resolves.toBe(0);
    }
  });

  it(
    "starts again on the migrated database, applying nothing",
    async () => {
      expect.hasAssertions();

      const next = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
          DatabaseModule,
        ],
      }).compile();

      await expect(
        appliedMigrations(next.get(DataSource)),
      ).resolves.toHaveLength(LEXICO_DATABASE_MIGRATIONS.length);

      await next.close();
    },
    CONTAINER_TIMEOUT_MILLISECONDS,
  );
});
