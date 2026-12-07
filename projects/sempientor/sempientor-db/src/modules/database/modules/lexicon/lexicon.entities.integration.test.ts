import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import {
  IngestionCheckpoint,
  Pronunciation,
  Sense,
  Word,
} from "./lexicon.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/**
 * Round-trips attested words with their senses and pronunciations through a
 * throwaway Postgres migrated by the real migration, and asserts the natural
 * keys ingestion upserts by.
 */
describe("lexicon entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a word with every part of its entry. */
  async function saveWord(
    overrides: Partial<Word> = {},
    parts: {
      pronunciations?: Partial<Pronunciation>[];
      senses?: Partial<Sense>[];
    } = {},
  ): Promise<Word> {
    const words = database.repository(Word);

    return words.save(
      words.create({
        etymology: "From Latin, to write down.",
        hyphenation: ["de", "scribe"],
        language: "en",
        lemma: "describe",
        partOfSpeech: "verb",
        ...overrides,
        pronunciations: (parts.pronunciations ?? []).map((pronunciation) =>
          database.repository(Pronunciation).create(pronunciation),
        ),
        senses: (parts.senses ?? []).map((sense) =>
          database.repository(Sense).create(sense),
        ),
      }),
    );
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table ingestion_checkpoints, pronunciations, senses, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a word with its senses and pronunciations", async () => {
    expect.hasAssertions();

    const saved = await saveWord(
      {},
      {
        pronunciations: [
          { accent: "General American", ipa: "/dɪˈskɹaɪb/", source: "lexicon" },
          { ipa: "/dɪˈskɹaɪb/", source: "pronunciation-dictionary" },
        ],
        senses: [
          {
            examples: ["She described the scene."],
            gloss: "To represent in words.",
            position: 0,
          },
          { gloss: "To trace the outline of.", position: 1 },
        ],
      },
    );

    const found = await database.repository(Word).findOneOrFail({
      relations: { pronunciations: true, senses: true },
      where: { id: saved.id },
    });

    expect(found).toMatchObject({
      etymology: "From Latin, to write down.",
      etymologyNumber: 0,
      hyphenation: ["de", "scribe"],
      language: "en",
      lemma: "describe",
      partOfSpeech: "verb",
    });
    expect(found.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/u);
    expect(
      found.senses.toSorted((a, b) => a.position - b.position),
    ).toMatchObject([
      {
        examples: ["She described the scene."],
        gloss: "To represent in words.",
        position: 0,
      },
      { examples: [], gloss: "To trace the outline of.", position: 1 },
    ]);
    expect(found.pronunciations).toHaveLength(2);
    expect(
      found.pronunciations.map(({ accent }) => accent).toSorted(),
    ).toStrictEqual(["", "General American"]);
  });

  it("stores no etymology or hyphenation as null", async () => {
    expect.hasAssertions();

    const saved = await saveWord({ etymology: null, hyphenation: null });
    const found = await database
      .repository(Word)
      .findOneByOrFail({ id: saved.id });

    expect(found.etymology).toBeNull();
    expect(found.hyphenation).toBeNull();
  });

  it("rejects a second word with the same natural key", async () => {
    expect.hasAssertions();

    await saveWord();

    await expect(saveWord()).rejects.toThrow(/duplicate key value/u);
  });

  it("keeps words apart by part of speech, etymology number and language", async () => {
    expect.hasAssertions();

    await saveWord();
    await saveWord({ partOfSpeech: "noun" });
    await saveWord({ etymologyNumber: 2 });
    await saveWord({ language: "fr" });

    await expect(database.repository(Word).count()).resolves.toBe(4);
  });

  it("lets an upsert by natural key update the word in place", async () => {
    expect.hasAssertions();

    await saveWord();
    await database.repository(Word).upsert(
      {
        etymology: "Revised.",
        language: "en",
        lemma: "describe",
        partOfSpeech: "verb",
      },
      ["language", "lemma", "partOfSpeech", "etymologyNumber"],
    );

    await expect(database.repository(Word).count()).resolves.toBe(1);
    await expect(
      database.repository(Word).findOneByOrFail({ lemma: "describe" }),
    ).resolves.toMatchObject({ etymology: "Revised." });
  });

  it("rejects a second sense at the same position of a word", async () => {
    expect.hasAssertions();

    const word = await saveWord(
      {},
      { senses: [{ gloss: "One.", position: 0 }] },
    );

    await expect(
      database
        .repository(Sense)
        .insert({ gloss: "Two.", position: 0, word: { id: word.id } }),
    ).rejects.toThrow(/duplicate key value/u);
  });

  it("rejects a repeated pronunciation of a word from the same source", async () => {
    expect.hasAssertions();

    const word = await saveWord(
      {},
      { pronunciations: [{ ipa: "/a/", source: "lexicon" }] },
    );

    await expect(
      database
        .repository(Pronunciation)
        .insert({ ipa: "/a/", source: "lexicon", word: { id: word.id } }),
    ).rejects.toThrow(/duplicate key value/u);
  });

  it("deletes senses and pronunciations with their word", async () => {
    expect.hasAssertions();

    const word = await saveWord(
      {},
      {
        pronunciations: [{ ipa: "/a/", source: "lexicon" }],
        senses: [{ gloss: "One.", position: 0 }],
      },
    );

    await database.repository(Word).delete({ id: word.id });

    await expect(database.repository(Sense).count()).resolves.toBe(0);
    await expect(database.repository(Pronunciation).count()).resolves.toBe(0);
  });

  it("refuses a sense or pronunciation with no word", async () => {
    expect.hasAssertions();

    await expect(
      database.dataSource.query(
        "insert into senses (gloss, position) values ('Orphan.', 0)",
      ),
    ).rejects.toThrow(/null value/u);
    await expect(
      database.dataSource.query(
        "insert into pronunciations (ipa, source) values ('/a/', 'lexicon')",
      ),
    ).rejects.toThrow(/null value/u);
  });

  it("starts a stream's checkpoint at no committed lines and keeps one per stream", async () => {
    expect.hasAssertions();

    const checkpoints = database.repository(IngestionCheckpoint);
    const saved = await checkpoints.save(
      checkpoints.create({ source: "english.jsonl:7" }),
    );

    expect(saved.committedLines).toBe(0);
    await expect(
      checkpoints.save(checkpoints.create({ source: "english.jsonl:7" })),
    ).rejects.toThrow(/ingestion_checkpoints_source/u);
  });
});
