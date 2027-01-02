import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1796320189463 } from "../../../migrations/1796320189463-migration";
import { Migration1798863600000 } from "../../../migrations/1798863600000-migration";
import { AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS } from "../../../testing/affirmancy-database.fixture";

import { DATABASE_ENTITIES, databaseDataSource } from "./data-source.constants";
import { DatabaseService } from "./database.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { MigrationInterface, QueryRunner } from "typeorm";

const initial = new Migration1796320189463();
const naturalKeys = new Migration1798863600000();

let database: DatabaseTestingModule;

/** The statements the entities would still need to match the schema. */
async function pendingQueries(): Promise<string[]> {
  const pending = await database.dataSource.driver.createSchemaBuilder().log();

  return pending.upQueries.map(({ query }) => query);
}

/** Runs one direction of a migration in a transaction, as the command does. */
async function runMigration(
  migration: MigrationInterface,
  direction: "down" | "up",
): Promise<void> {
  const queryRunner: QueryRunner = database.dataSource.createQueryRunner();

  try {
    await queryRunner.startTransaction();
    await migration[direction](queryRunner);
    await queryRunner.commitTransaction();
  } finally {
    await queryRunner.release();
  }
}

/** Every row of the four tables the migration test fills. */
async function storedRows(): Promise<unknown[]> {
  return await database.dataSource.query(
    `SELECT to_jsonb(r) AS row FROM affirmancy.grammatical_forms r
      UNION ALL SELECT to_jsonb(r) FROM affirmancy.grammatical_form_examples r
      UNION ALL SELECT to_jsonb(r) FROM affirmancy.grammars r
      UNION ALL SELECT to_jsonb(r) FROM affirmancy.affirmations r`,
  );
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
    await runMigration(initial, "up");
    await runMigration(naturalKeys, "up");

    await expect(tableNames()).resolves.toContain("affirmations");
    await expect(pendingQueries()).resolves.toStrictEqual([]);
  });

  it("gives the affirmations table the subject type and id, the plain thread id and a unique rank per thread and grammar", async () => {
    const columns: { column_name: string }[] = await database.dataSource.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema = 'affirmancy' AND table_name = 'affirmations' ORDER BY column_name`,
    );
    const constraints: { constraint_name: string }[] =
      await database.dataSource.query(
        `SELECT constraint_name FROM information_schema.table_constraints WHERE table_schema = 'affirmancy' AND table_name = 'affirmations' AND constraint_name IN ('affirmation_rank_positive', 'affirmations_natural_key') ORDER BY constraint_name`,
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
      "affirmation_rank_positive",
      "affirmations_natural_key",
    ]);
  });

  it("keeps every stored row when the natural keys are named and unnamed", async () => {
    await runMigration(naturalKeys, "down");
    await database.dataSource.query(
      `WITH form AS (INSERT INTO affirmancy.grammatical_forms (name, slug, note) VALUES ('Finite', 'finite', 'A form') RETURNING id),
        example AS (INSERT INTO affirmancy.grammatical_form_examples (form_id, rank, text) SELECT id, 1, 'I rest.' FROM form),
        grammar AS (INSERT INTO affirmancy.grammars (name, slug, note, emoji, form_id) SELECT 'Finite', 'finite', 'A grammar', '🌱', id FROM form RETURNING id)
        INSERT INTO affirmancy.affirmations (grammar_id, rank, subject_id, subject_type, text, thread_id)
        SELECT id, 1, uuidv7(), 'angelic-choir', 'I rest.', uuidv7() FROM grammar`,
    );
    const before = await storedRows();

    expect(before).toHaveLength(4);

    await runMigration(naturalKeys, "up");

    await expect(storedRows()).resolves.toStrictEqual(before);

    await runMigration(naturalKeys, "down");

    await expect(storedRows()).resolves.toStrictEqual(before);

    await runMigration(naturalKeys, "up");
  });

  it("reverts to an empty schema and applies again", async () => {
    await runMigration(naturalKeys, "down");
    await runMigration(initial, "down");

    await expect(tableNames()).resolves.toStrictEqual([]);

    await runMigration(initial, "up");
    await runMigration(naturalKeys, "up");

    await expect(pendingQueries()).resolves.toStrictEqual([]);
  });
});
