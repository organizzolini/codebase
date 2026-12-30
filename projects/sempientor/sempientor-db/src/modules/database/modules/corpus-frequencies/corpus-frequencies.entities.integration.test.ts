import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../../../testing/sempientor-database.fixture";

import { CorpusFrequency } from "./corpus-frequencies.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/**
 * Round-trips corpus frequencies through a throwaway Postgres migrated by the
 * real migrations, and asserts the natural key a loader upserts by.
 */
describe("corpus frequencies entities", () => {
  let database: DatabaseTestingModule;

  beforeAll(async () => {
    database = await startSempientorDatabase();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query("truncate table corpus_frequencies");
  });

  afterAll(async () => {
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  it("round-trips a word with its language, count and times", async () => {
    expect.hasAssertions();

    const frequencies = database.repository(CorpusFrequency);
    const saved = await frequencies.save(
      frequencies.create({ occurrences: 12_345_678_901, word: "unkind" }),
    );

    await expect(
      frequencies.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      language: "en",
      occurrences: 12_345_678_901,
      word: "unkind",
    });
  });

  it("lets an upsert by language and word keep one row and rejects a duplicate", async () => {
    expect.hasAssertions();

    const frequencies = database.repository(CorpusFrequency);

    await frequencies.upsert({ occurrences: 3, word: "unkind" }, [
      "language",
      "word",
    ]);
    await frequencies.upsert({ occurrences: 9, word: "unkind" }, [
      "language",
      "word",
    ]);

    await expect(frequencies.find()).resolves.toMatchObject([
      { occurrences: 9, word: "unkind" },
    ]);
    await expect(
      frequencies.insert({ occurrences: 1, word: "unkind" }),
    ).rejects.toThrow(/corpus_frequencies_language_word/);
    await expect(
      frequencies.insert({ language: "de", occurrences: 1, word: "unkind" }),
    ).resolves.toBeDefined();
  });
});
