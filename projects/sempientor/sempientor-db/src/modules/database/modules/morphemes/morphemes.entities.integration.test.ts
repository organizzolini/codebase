import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Word } from "../lexicon/lexicon.entities";

import {
  MorphemeForm,
  MorphemePartOfSpeech,
  WordMorpheme,
} from "./morphemes.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/**
 * Round-trips morpheme forms, their parts of speech and the word splits through
 * a throwaway Postgres migrated by the real migrations, and asserts the natural
 * keys each is written by.
 */
describe("morphemes entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a suffix morpheme form. */
  async function saveMorpheme(form: string): Promise<MorphemeForm> {
    const morphemes = database.repository(MorphemeForm);

    return morphemes.save(morphemes.create({ form, kind: "suffix" }));
  }

  /** Saves a word. */
  async function saveWord(lemma: string): Promise<Word> {
    const words = database.repository(Word);

    return words.save(words.create({ lemma, partOfSpeech: "noun" }));
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table word_morphemes, morpheme_speech_parts, morpheme_forms, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a morpheme form with its defaults", async () => {
    expect.hasAssertions();

    const saved = await saveMorpheme("ness");

    await expect(
      database.repository(MorphemeForm).findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      form: "ness",
      inWiktionary: false,
      kind: "suffix",
      language: "en",
      wordCount: 0,
      wordId: null,
    });
  });

  it("rejects a second morpheme form of the same language, kind and form", async () => {
    expect.hasAssertions();

    await saveMorpheme("ness");

    await expect(saveMorpheme("ness")).rejects.toThrow(
      /morpheme_forms_natural_key/,
    );
  });

  it("round-trips a part of speech and rejects a repeat for one morpheme", async () => {
    expect.hasAssertions();

    const morpheme = await saveMorpheme("ness");
    const parts = database.repository(MorphemePartOfSpeech);
    const saved = await parts.save(
      parts.create({
        morphemeId: morpheme.id,
        partOfSpeech: "noun",
        wordCount: 7,
      }),
    );

    await expect(
      parts.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      morphemeId: morpheme.id,
      partOfSpeech: "noun",
      wordCount: 7,
    });
    await expect(
      parts.insert({ morphemeId: morpheme.id, partOfSpeech: "noun" }),
    ).rejects.toThrow(/morpheme_speech_parts_morpheme_part/);
  });

  it("round-trips a word split and rejects a repeated place in one split", async () => {
    expect.hasAssertions();

    const word = await saveWord("happiness");
    const morpheme = await saveMorpheme("ness");
    const splits = database.repository(WordMorpheme);
    const saved = await splits.save(
      splits.create({
        inWiktionary: true,
        morphemeId: morpheme.id,
        position: 1,
        split: 0,
        wordId: word.id,
      }),
    );

    await expect(
      splits.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      inWiktionary: true,
      morphemeId: morpheme.id,
      position: 1,
      split: 0,
      wordId: word.id,
    });
    await expect(
      splits.insert({
        morphemeId: morpheme.id,
        position: 1,
        split: 0,
        wordId: word.id,
      }),
    ).rejects.toThrow(/word_morphemes_word_split_position/);
    await expect(
      splits.insert({
        morphemeId: morpheme.id,
        position: 1,
        split: 1,
        wordId: word.id,
      }),
    ).resolves.toBeDefined();
  });
});
