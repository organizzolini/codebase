import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../database/data-source.constants";

import { GRAMMATICAL_AXES } from "./grammar.constants";
import { GrammarService } from "./grammar.service";
import { GrammaticalCombinationExample } from "./modules/grammatical-combination/grammatical-combination-example.entity";
import { GrammaticalCombination } from "./modules/grammatical-combination/grammatical-combination.entity";
import { GrammaticalMood } from "./modules/grammatical-mood/grammatical-mood.entity";
import { GrammaticalVoice } from "./modules/grammatical-voice/grammatical-voice.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const SCHEMA_NAME = "affirmancy";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const UNIQUE_VIOLATION_CODE = "23505";

let database: DatabaseTestingModule;
let grammarService: GrammarService;

async function countRows(
  entity: Parameters<typeof database.repository>[0],
): Promise<number> {
  return database.repository(entity).count();
}

/** What a seed owns, without the ids and timestamps a re-insert changes. */
async function projectSeededContent(): Promise<unknown[]> {
  return Promise.all([
    database.dataSource.query(
      `SELECT name, description FROM "${SCHEMA_NAME}"."grammatical_tenses" ORDER BY name`,
    ),
    database.dataSource.query(
      `SELECT position, text FROM "${SCHEMA_NAME}"."grammatical_tense_examples" ORDER BY position, text`,
    ),
    database.dataSource.query(
      `SELECT emoji, description FROM "${SCHEMA_NAME}"."grammatical_combinations" ORDER BY emoji`,
    ),
  ]);
}

/** Runs the seed as the CLI does, in one transaction. */
async function seedInTransaction(): Promise<void> {
  await database.dataSource.transaction(async (entityManager) => {
    await grammarService.seed(entityManager);
  });
}

/** Every row of every grammatical table, so two snapshots can be compared. */
async function snapshotGrammaticalTables(): Promise<Record<string, unknown>> {
  const tableNames = database.dataSource.entityMetadatas
    .map(({ tableName }) => tableName)
    .filter((tableName) => tableName.startsWith("grammatical_"));
  const snapshot: Record<string, unknown> = {};

  for (const tableName of tableNames.toSorted()) {
    snapshot[tableName] = await database.dataSource.query(
      `SELECT * FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
    );
  }

  return snapshot;
}

describe(GrammarService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [GrammarService],
    });
    grammarService = database.module.get(GrammarService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  describe("schema", () => {
    it("builds the schema from the migrations alone, leaving nothing for the entities to change", async () => {
      const pending = await database.dataSource.driver
        .createSchemaBuilder()
        .log();

      expect(pending.upQueries.map(({ query }) => query)).toStrictEqual([]);
    });

    it("names the tables in plural snake case", () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => tableName.startsWith("grammatical_"))
        .toSorted();

      expect(tableNames).toStrictEqual([
        "grammatical_aspect_examples",
        "grammatical_aspects",
        "grammatical_combination_examples",
        "grammatical_combinations",
        "grammatical_deixis",
        "grammatical_deixis_examples",
        "grammatical_form_examples",
        "grammatical_forms",
        "grammatical_mood_examples",
        "grammatical_moods",
        "grammatical_number_examples",
        "grammatical_numbers",
        "grammatical_person_examples",
        "grammatical_persons",
        "grammatical_polarities",
        "grammatical_polarity_examples",
        "grammatical_tense_examples",
        "grammatical_tenses",
        "grammatical_voice_examples",
        "grammatical_voices",
      ]);
    });
  });

  describe("combination uniqueness", () => {
    const TEST_DESCRIPTION = "combination uniqueness test";

    afterAll(async (): Promise<void> => {
      await database
        .repository(GrammaticalCombination)
        .delete({ description: TEST_DESCRIPTION });
      await database.repository(GrammaticalMood).delete({ name: "TEST_MOOD" });
      await database
        .repository(GrammaticalVoice)
        .delete({ name: "TEST_VOICE" });
    });

    it("allows two combinations that differ only by a null axis, and rejects an exact repeat", async () => {
      const repository = database.repository(GrammaticalCombination);
      const mood = await database
        .repository(GrammaticalMood)
        .save({ description: "a mood", name: "TEST_MOOD" });
      const voice = await database
        .repository(GrammaticalVoice)
        .save({ description: "a voice", name: "TEST_VOICE" });
      const base = { description: TEST_DESCRIPTION, emoji: "🧪" };

      await repository.save(repository.create({ ...base, mood, voice }));
      await repository.save(repository.create({ ...base, mood }));

      await expect(
        repository.save(repository.create({ ...base, mood, voice })),
      ).rejects.toMatchObject({ code: UNIQUE_VIOLATION_CODE });
      await expect(
        repository.save(repository.create({ ...base, mood })),
      ).rejects.toMatchObject({ code: UNIQUE_VIOLATION_CODE });
    });

    it("rejects a second combination that leaves every axis unset", async () => {
      const repository = database.repository(GrammaticalCombination);
      const base = { description: TEST_DESCRIPTION, emoji: "🧪" };

      await repository.save(repository.create(base));

      await expect(
        repository.save(repository.create(base)),
      ).rejects.toMatchObject({ code: UNIQUE_VIOLATION_CODE });
    });
  });

  describe("seed", () => {
    beforeAll(async (): Promise<void> => {
      await seedInTransaction();
    });

    it("loads every axis value, its examples, the 16 grammars and their examples", async () => {
      for (const { axisEntity, exampleEntity, seeds } of GRAMMATICAL_AXES) {
        await expect(countRows(axisEntity)).resolves.toBe(seeds.length);
        await expect(countRows(exampleEntity)).resolves.toBe(seeds.length * 6);
      }

      await expect(countRows(GrammaticalCombination)).resolves.toBe(16);
      await expect(countRows(GrammaticalCombinationExample)).resolves.toBe(96);
    });

    it("links each grammar to the values it chooses and leaves the rest null", async () => {
      const gerund = await database
        .repository(GrammaticalCombination)
        .findOneOrFail({
          relations: { form: true, mood: true, voice: true },
          where: { emoji: "💡" },
        });

      expect(gerund.form?.name).toBe("GERUND");
      expect(gerund.voice?.name).toBe("ACTIVE");
      expect(gerund.mood).toBeNull();
    });

    it("changes nothing when run again", async () => {
      const before = await snapshotGrammaticalTables();

      await seedInTransaction();

      await expect(snapshotGrammaticalTables()).resolves.toStrictEqual(before);
    });

    it("keeps an example past the last seeded text, because a seed never deletes", async () => {
      await database.dataSource.query(
        `INSERT INTO "${SCHEMA_NAME}"."grammatical_tense_examples" (tense_id, position, text) SELECT id, 99, 'a surplus example' FROM "${SCHEMA_NAME}"."grammatical_tenses" WHERE name = 'PAST'`,
      );
      await seedInTransaction();

      const surplusRows = await database.dataSource.query<{ text: string }[]>(
        `SELECT text FROM "${SCHEMA_NAME}"."grammatical_tense_examples" WHERE position = 99`,
      );

      expect(surplusRows).toStrictEqual([{ text: "a surplus example" }]);

      await database.dataSource.query(
        `DELETE FROM "${SCHEMA_NAME}"."grammatical_tense_examples" WHERE position = 99`,
      );
    });

    it("repairs a changed description, a missing example and a changed grammar", async () => {
      const before = await projectSeededContent();

      await database.dataSource.query(
        `UPDATE "${SCHEMA_NAME}"."grammatical_tenses" SET description = 'drifted' WHERE name = 'PAST'`,
      );
      await database.dataSource.query(
        `DELETE FROM "${SCHEMA_NAME}"."grammatical_tense_examples" WHERE position = 2`,
      );
      await database.dataSource.query(
        `UPDATE "${SCHEMA_NAME}"."grammatical_combinations" SET emoji = 'x' WHERE emoji = '💡'`,
      );

      await expect(projectSeededContent()).resolves.not.toStrictEqual(before);

      await seedInTransaction();

      await expect(projectSeededContent()).resolves.toStrictEqual(before);
    });
  });
});
