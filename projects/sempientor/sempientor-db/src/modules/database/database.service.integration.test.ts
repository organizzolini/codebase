import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1797504000123 } from "../../../migrations/1797504000123-migration";
import { Migration1797961727298 } from "../../../migrations/1797961727298-migration";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DatabaseService } from "./database.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { MigrationInterface } from "typeorm";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The tables the contract step drops or renames away. */
const SUPERSEDED_TABLES = [
  "affixes",
  "candidate_parts",
  "candidates",
  "coinage_reading_parts",
  "coinage_readings",
  "ingestion_checkpoints",
  "model_verdicts",
  "morpheme_forms",
  "morphemization_parts",
  "morphemizations",
  "occupancies",
  "review_decisions",
  "semantic_cells",
  "word_affixes",
];

let database: DatabaseTestingModule;

/** The contract migration and every later one, oldest first; a later migration joins this list. */
function contractAndLater(): MigrationInterface[] {
  return [new Migration1797504000123(), new Migration1797961727298()];
}

/** The statements the entities would still need to match the migrated schema. */
async function pendingQueries(): Promise<string[]> {
  const pending = await database.dataSource.driver.createSchemaBuilder().log();

  return pending.upQueries.map(({ query }) => query);
}

/** Runs `up` of the contract migration and every later one, in one transaction. */
async function reapply(): Promise<void> {
  const runner = database.dataSource.createQueryRunner();

  await runner.startTransaction();

  try {
    for (const migration of contractAndLater()) {
      await migration.up(runner);
    }

    await runner.commitTransaction();
  } catch (error) {
    await runner.rollbackTransaction();
    throw error;
  } finally {
    await runner.release();
  }
}

/** Runs `down` of every later migration, newest first, then the contract's, in one transaction, as the migration runner would. */
async function revert(): Promise<void> {
  const runner = database.dataSource.createQueryRunner();

  await runner.startTransaction();

  try {
    for (const migration of contractAndLater().toReversed()) {
      await migration.down(runner);
    }

    await runner.commitTransaction();
  } catch (error) {
    await runner.rollbackTransaction();
    throw error;
  } finally {
    await runner.release();
  }
}

/** The names of the tables the schema holds, the bookkeeping table left out. */
async function tableNames(): Promise<string[]> {
  const rows: { table_name: string }[] = await database.dataSource.query(
    `select table_name from information_schema.tables where table_schema = 'sempientor' and table_name <> 'migrations' order by table_name`,
  );

  return rows.map(({ table_name: tableName }) => tableName);
}

/** Boots the real migrations over a throwaway Postgres and proves the schema they leave. */
describe(DatabaseService, () => {
  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("leaves nothing for the entities to change", async () => {
    await expect(pendingQueries()).resolves.toStrictEqual([]);
  });

  it("holds the final tables and none of the superseded ones", async () => {
    const tables = await tableNames();

    expect(tables).toStrictEqual(
      expect.arrayContaining([
        "coinage_parts",
        "coinages",
        "morphemes",
        "word_morphemes",
      ]),
    );

    for (const superseded of SUPERSEDED_TABLES) {
      expect(tables).not.toContain(superseded);
    }
  });

  it("refuses to revert while a sense table holds rows, and drops nothing", async () => {
    const before = await tableNames();

    await database.dataSource.query(
      `with m as (
         insert into morphemes (form, kind) values ('un', 'prefix') returning id)
       insert into morpheme_senses (morpheme_id, position, selected_parts_of_speech)
       select id, 0, '{}' from m`,
    );

    await expect(revert()).rejects.toThrow(/morpheme_senses/u);
    await expect(tableNames()).resolves.toStrictEqual(before);
    await expect(pendingQueries()).resolves.toStrictEqual([]);
  });

  it("reverts and reapplies once the sense tables are empty", async () => {
    await database.dataSource.query("delete from morpheme_senses");
    await revert();

    await expect(tableNames()).resolves.toContain("morpheme_forms");

    await reapply();

    await expect(pendingQueries()).resolves.toStrictEqual([]);
  });

  it("clears induced senses that predate the morpheme column rather than failing on them", async () => {
    await revert();
    await database.dataSource.query(
      `with a as (
         insert into affixes (form, kind) values ('un', 'prefix') returning id)
       insert into morpheme_senses (affix_id, position)
       select id, 0 from a`,
    );

    await reapply();

    const counts: { members: string; senses: string }[] =
      await database.dataSource.query(
        "select (select count(*) from morpheme_senses) as senses, (select count(*) from morpheme_sense_members) as members",
      );

    expect(counts).toStrictEqual([{ members: "0", senses: "0" }]);
  });
});
