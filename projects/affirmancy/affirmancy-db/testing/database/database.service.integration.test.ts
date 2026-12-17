import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1796320189463 } from "../../migrations/1796320189463-migration";
import {
  DATABASE_ENTITIES,
  databaseDataSource,
} from "../../src/modules/database/data-source.constants";
import { DatabaseService } from "../../src/modules/database/database.service";
import { AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS } from "../affirmancy-database.fixture";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { QueryRunner } from "typeorm";

let database: DatabaseTestingModule;

/** The statements the entities would still need to match the schema. */
async function pendingQueries(): Promise<string[]> {
  const pending = await database.dataSource.driver.createSchemaBuilder().log();

  return pending.upQueries.map(({ query }) => query);
}

/** Runs one direction of the initial migration. */
async function runMigration(direction: "down" | "up"): Promise<void> {
  const queryRunner: QueryRunner = database.dataSource.createQueryRunner();

  try {
    await new Migration1796320189463()[direction](queryRunner);
  } finally {
    await queryRunner.release();
  }
}

/** The names of the tables the schema holds, the migration bookkeeping table left out. */
async function tableNames(): Promise<string[]> {
  const rows: { table_name: string }[] = await database.dataSource.query(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'affirmancy' AND table_name <> 'migrations' ORDER BY table_name`,
  );

  return rows.map(({ table_name: tableName }) => tableName);
}

describe(DatabaseService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      migrations: [],
      project: "affirmancy",
    });
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("gives the TypeORM CLI a data source that never synchronizes and reads the migrations folder", () => {
    expect(databaseDataSource.options).toMatchObject({
      migrations: ["migrations/*.ts"],
      synchronize: false,
    });
  });

  it("creates a schema that leaves nothing for the entities to change", async () => {
    await runMigration("up");

    await expect(tableNames()).resolves.toContain("affirmations");
    await expect(pendingQueries()).resolves.toStrictEqual([]);
  });

  it("gives the affirmations table the subject type and id, the plain thread id and a unique rank per thread and grammar", async () => {
    const columns: { column_name: string }[] = await database.dataSource.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema = 'affirmancy' AND table_name = 'affirmations' ORDER BY column_name`,
    );
    const constraints: { constraint_name: string }[] =
      await database.dataSource.query(
        String.raw`SELECT constraint_name FROM information_schema.table_constraints WHERE table_schema = 'affirmancy' AND table_name = 'affirmations' AND constraint_name LIKE 'affirmation\_rank%' ORDER BY constraint_name`,
      );

    expect(columns.map(({ column_name: name }) => name)).toStrictEqual([
      "created_at",
      "created_by",
      "grammar_id",
      "id",
      "rank",
      "subject_id",
      "subject_type",
      "text",
      "thread_id",
      "updated_at",
      "updated_by",
    ]);
    expect(constraints.map(({ constraint_name: name }) => name)).toStrictEqual([
      "affirmation_rank",
      "affirmation_rank_positive",
    ]);
  });

  it("reverts to an empty schema and applies again", async () => {
    await runMigration("down");

    await expect(tableNames()).resolves.toStrictEqual([]);

    await runMigration("up");

    await expect(pendingQueries()).resolves.toStrictEqual([]);
  });
});
