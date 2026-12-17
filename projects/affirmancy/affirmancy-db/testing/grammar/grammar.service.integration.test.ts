import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../../src/modules/database/data-source.constants";
import { GRAMMATICAL_AXES } from "../../src/modules/grammar/grammar.constants";
import { GrammarService } from "../../src/modules/grammar/grammar.service";
import { GrammarExample } from "../../src/modules/grammar/modules/grammar/grammar-example.entities";
import { Grammar } from "../../src/modules/grammar/modules/grammar/grammar.entities";
import { GrammaticalMood } from "../../src/modules/grammar/modules/grammar/modules/grammatical-form/modules/grammatical-mood/grammatical-mood.entities";
import { GrammaticalVoice } from "../../src/modules/grammar/modules/grammar/modules/grammatical-voice/grammatical-voice.entities";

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
      `SELECT name, note, slug FROM "${SCHEMA_NAME}"."grammatical_tenses" ORDER BY name`,
    ),
    database.dataSource.query(
      `SELECT rank, text FROM "${SCHEMA_NAME}"."grammatical_tense_examples" ORDER BY rank, text`,
    ),
    database.dataSource.query(
      `SELECT emoji, note FROM "${SCHEMA_NAME}"."grammars" ORDER BY emoji`,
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
    .filter(
      (tableName) =>
        tableName.startsWith("grammar") || tableName.startsWith("grammatical_"),
    );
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
        .filter(
          (tableName) =>
            tableName.startsWith("grammar") ||
            tableName.startsWith("grammatical_"),
        )
        .toSorted();

      expect(tableNames).toStrictEqual([
        "grammar_examples",
        "grammars",
        "grammatical_aspect_examples",
        "grammatical_aspects",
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

  describe("grammar uniqueness", () => {
    const TEST_NOTE = "grammar uniqueness test";

    afterAll(async (): Promise<void> => {
      await database.repository(Grammar).delete({ note: TEST_NOTE });
      await database.repository(GrammaticalMood).delete({ slug: "test-mood" });
      await database
        .repository(GrammaticalVoice)
        .delete({ slug: "test-voice" });
    });

    it("allows two grammars that differ only by a null axis, and rejects an exact repeat", async () => {
      const repository = database.repository(Grammar);
      const mood = await database
        .repository(GrammaticalMood)
        .save({ name: "Test Mood", note: "a mood", slug: "test-mood" });
      const voice = await database
        .repository(GrammaticalVoice)
        .save({ name: "Test Voice", note: "a voice", slug: "test-voice" });
      const base = { note: TEST_NOTE };
      const labelled = (label: string): Record<string, string> => ({
        ...base,
        emoji: "🧪",
        name: `Test ${label}`,
        slug: `test-${label}`,
      });

      await repository.save(
        repository.create({ ...labelled("one"), mood, voice }),
      );
      await repository.save(repository.create({ ...labelled("two"), mood }));

      await expect(
        repository.save(
          repository.create({ ...labelled("three"), mood, voice }),
        ),
      ).rejects.toMatchObject({ code: UNIQUE_VIOLATION_CODE });
      await expect(
        repository.save(repository.create({ ...labelled("four"), mood })),
      ).rejects.toMatchObject({ code: UNIQUE_VIOLATION_CODE });
    });

    it("rejects a second grammar that leaves every axis unset", async () => {
      const repository = database.repository(Grammar);
      const first = {
        emoji: "🧪",
        name: "Test Empty One",
        note: TEST_NOTE,
        slug: "test-empty-one",
      };

      await repository.save(repository.create(first));

      await expect(
        repository.save(
          repository.create({
            ...first,
            emoji: "🧫",
            name: "Test Empty Two",
            slug: "test-empty-two",
          }),
        ),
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

      await expect(countRows(Grammar)).resolves.toBe(16);
      await expect(countRows(GrammarExample)).resolves.toBe(96);
    });

    it("links each grammar to the values it chooses and leaves the rest null", async () => {
      const gerund = await database.repository(Grammar).findOneOrFail({
        relations: { form: true, mood: true, voice: true },
        where: { emoji: "💡" },
      });

      expect(gerund.form?.name).toBe("Gerund");
      expect(gerund.voice?.name).toBe("Active");
      expect(gerund.mood).toBeNull();
    });

    it("changes nothing when run again", async () => {
      const before = await snapshotGrammaticalTables();

      await seedInTransaction();

      await expect(snapshotGrammaticalTables()).resolves.toStrictEqual(before);
    });

    it("keeps an example past the last seeded text, because a seed never deletes", async () => {
      await database.dataSource.query(
        `INSERT INTO "${SCHEMA_NAME}"."grammatical_tense_examples" (tense_id, rank, text) SELECT id, 99, 'a surplus example' FROM "${SCHEMA_NAME}"."grammatical_tenses" WHERE slug = 'past'`,
      );
      await seedInTransaction();

      const surplusRows = await database.dataSource.query<{ text: string }[]>(
        `SELECT text FROM "${SCHEMA_NAME}"."grammatical_tense_examples" WHERE rank = 99`,
      );

      expect(surplusRows).toStrictEqual([{ text: "a surplus example" }]);

      await database.dataSource.query(
        `DELETE FROM "${SCHEMA_NAME}"."grammatical_tense_examples" WHERE rank = 99`,
      );
    });

    it("repairs a changed note, a missing example and a changed grammar", async () => {
      const before = await projectSeededContent();

      await database.dataSource.query(
        `UPDATE "${SCHEMA_NAME}"."grammatical_tenses" SET note = 'drifted' WHERE slug = 'past'`,
      );
      await database.dataSource.query(
        `DELETE FROM "${SCHEMA_NAME}"."grammatical_tense_examples" WHERE rank = 2`,
      );
      await database.dataSource.query(
        `UPDATE "${SCHEMA_NAME}"."grammars" SET emoji = '🧪' WHERE emoji = '💡'`,
      );

      await expect(projectSeededContent()).resolves.not.toStrictEqual(before);

      await seedInTransaction();

      await expect(projectSeededContent()).resolves.toStrictEqual(before);
    });
  });
});
