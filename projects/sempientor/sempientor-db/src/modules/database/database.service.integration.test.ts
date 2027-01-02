import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { Migration1797504000123 } from "../../../migrations/1797504000123-migration";
import { Migration1797961727298 } from "../../../migrations/1797961727298-migration";
import { Migration1798859282740 } from "../../../migrations/1798859282740-migration";
import { Migration1798860879807 } from "../../../migrations/1798860879807-migration";
import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../testing/sempientor-database.fixture";

import { DatabaseService } from "./database.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { MigrationInterface, QueryRunner } from "typeorm";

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
  return [
    new Migration1797504000123(),
    new Migration1797961727298(),
    new Migration1798859282740(),
    new Migration1798860879807(),
  ];
}

/** Runs `work` in one transaction, as the migration runner would. */
async function inTransaction(
  work: (runner: QueryRunner) => Promise<void>,
): Promise<void> {
  const runner = database.dataSource.createQueryRunner();

  await runner.startTransaction();

  try {
    await work(runner);
    await runner.commitTransaction();
  } catch (error) {
    await runner.rollbackTransaction();
    throw error;
  } finally {
    await runner.release();
  }
}

/** The statements the entities would still need to match the migrated schema. */
async function pendingQueries(): Promise<string[]> {
  const pending = await database.dataSource.driver.createSchemaBuilder().log();

  return pending.upQueries.map(({ query }) => query);
}

/** Runs `up` of the contract migration and every later one. */
async function reapply(): Promise<void> {
  await inTransaction(async (runner) => {
    for (const migration of contractAndLater()) {
      await migration.up(runner);
    }
  });
}

/** Runs `down` of every later migration, newest first, then the contract's. */
async function revert(): Promise<void> {
  await inTransaction(async (runner) => {
    for (const migration of contractAndLater().toReversed()) {
      await migration.down(runner);
    }
  });
}

/** Stores a survey's gap in the cell of each pair of bins, as rows stood before the label column. */
async function storeCells(bins: readonly [number, number][]): Promise<void> {
  const cells = bins.map(([size, age]) =>
    JSON.stringify({
      bounds: [
        { axis: "size", bin: size, bins: 5 },
        { axis: "age", bin: age, bins: 10 },
      ],
    }),
  );

  await database.dataSource.query(
    `with s as (
       insert into surveys (kind, parameters) values ('morphological', '{}') returning id)
     insert into semantic_gaps (survey_id, cell, rank, occupied_neighbors)
     select s.id, c::jsonb, 1, 0 from s, unnest($1::text[]) as c`,
    [cells],
  );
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
    database = await startSempientorDatabase();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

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

  describe("the semantic gap label", () => {
    const label = new Migration1798860879807();

    beforeEach(async () => {
      await inTransaction(async (runner) => label.down(runner));
    });

    afterEach(async () => {
      await database.dataSource.query("truncate table surveys cascade");
    });

    it("fills the label of a stored cell in axis order and leaves nothing to change", async () => {
      await storeCells([
        [2, 10],
        [10, 2],
      ]);
      await inTransaction(async (runner) => label.up(runner));

      await expect(
        database.dataSource.query<{ form: string }[]>(
          "select form from semantic_gaps order by form",
        ),
      ).resolves.toStrictEqual([
        { form: "size:10/5 | age:2/10" },
        { form: "size:2/5 | age:10/10" },
      ]);
      await expect(pendingQueries()).resolves.toStrictEqual([]);
    });

    it("refuses two rows of one cell and keeps both", async () => {
      await storeCells([
        [2, 5],
        [2, 5],
      ]);

      await expect(
        inTransaction(async (runner) => label.up(runner)),
      ).rejects.toThrow(/semantic_gaps_natural_key/u);
      await expect(
        database.dataSource.query<{ count: number }[]>(
          "select count(*)::int as count from semantic_gaps",
        ),
      ).resolves.toStrictEqual([{ count: 2 }]);

      await database.dataSource.query("truncate table surveys cascade");
      await inTransaction(async (runner) => label.up(runner));

      await expect(pendingQueries()).resolves.toStrictEqual([]);
    });
  });
});
