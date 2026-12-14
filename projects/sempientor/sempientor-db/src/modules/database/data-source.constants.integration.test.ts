import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "./data-source.constants";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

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

/** The statements the entities would still need to match the migrated schema. */
async function pendingQueries(): Promise<string[]> {
  const pending = await database.dataSource.driver.createSchemaBuilder().log();

  return pending.upQueries.map(({ query }) => query);
}

/** The names of the tables the schema holds, the bookkeeping table left out. */
async function tableNames(): Promise<string[]> {
  const rows: { table_name: string }[] = await database.dataSource.query(
    `select table_name from information_schema.tables where table_schema = 'sempientor' and table_name <> 'migrations' order by table_name`,
  );

  return rows.map(({ table_name: tableName }) => tableName);
}

describe("sempientor migrations", () => {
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
});
