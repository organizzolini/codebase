import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../database/data-source.constants";

import { GrammarService } from "./grammar.service";
import { GrammaticalMood } from "./modules/grammatical-mood/grammatical-mood.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

vi.mock(
  "./modules/grammatical-combination/grammatical-combination.constants",
  () => ({
    GRAMMATICAL_COMBINATION_SEEDS: [
      {
        aspect: null,
        deixis: null,
        description: "names a mood no axis has",
        emoji: "🧪",
        examples: [],
        form: null,
        mood: "NOT_A_MOOD",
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
      providers: [GrammarService],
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
    ).rejects.toThrow("The mood axis has no value named NOT_A_MOOD.");
    await expect(database.repository(GrammaticalMood).count()).resolves.toBe(0);
  });
});
