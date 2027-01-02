import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../database/data-source.constants";
import { DatabaseSeedingService } from "../database/modules/database-seeding/database-seeding.service";
import { SubjectService } from "../subject/subject.service";

import { GrammarService } from "./grammar.service";
import { GrammaticalMood } from "./modules/grammatical-axis/modules/grammatical-form/modules/grammatical-mood/grammatical-mood.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

vi.mock(
  import("./modules/grammar/grammar.constants"),
  async (importOriginal) => ({
    ...(await importOriginal()),
    GRAMMAR_SEEDS: [
      {
        aspect: null,
        deixis: null,
        emoji: "🧪",
        examples: [],
        form: null,
        mood: "Not a Mood",
        note: "names a mood no axis has",
        number: null,
        person: null,
        polarity: null,
        tense: null,
        voice: null,
      },
    ],
  }),
);

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

let database: DatabaseTestingModule;

describe("grammarService seed failure", () => {
  beforeAll(async (): Promise<void> => {
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [DatabaseSeedingService, GrammarService, SubjectService],
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("names the unknown value and rolls back every row it had written", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(GrammarService).seed(entityManager);
      }),
    ).rejects.toThrow("The mood axis has no value named Not a Mood.");
    await expect(database.repository(GrammaticalMood).count()).resolves.toBe(0);
  });
});
