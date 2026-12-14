import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1797331200456 } from "../../../../../migrations/1797331200456-migration";
import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Word } from "../lexicon/lexicon.entities";
import { Morpheme, WordMorpheme } from "../morphemes/morphemes.entities";

import { MorphemeSense, MorphemeSenseMember } from "./morpheme-senses.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** One word that bears the morpheme under test, with its place in a split. */
interface Occurrence {
  readonly word: Word;
  readonly wordMorpheme: WordMorpheme;
}

/**
 * Round-trips induced morpheme senses and the word morphemes assigned to them
 * through a throwaway Postgres migrated by the real migrations, and asserts
 * the required columns, the natural keys and the cascades.
 */
describe("morpheme senses entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a suffix morpheme, however nothing else yet bears it. */
  async function saveMorpheme(form: string): Promise<Morpheme> {
    const morphemes = database.repository(Morpheme);

    return morphemes.save(morphemes.create({ form, kind: "suffix" }));
  }

  /** Saves an induced sense of a morpheme at a position. */
  async function saveSense(
    morpheme: Morpheme,
    position: number,
    definition: string,
  ): Promise<MorphemeSense> {
    const senses = database.repository(MorphemeSense);

    return senses.save(
      senses.create({
        definition,
        morphemeId: morpheme.id,
        position,
        selectedPartsOfSpeech: ["verb"],
      }),
    );
  }

  /** Saves a word split on the morpheme; returns the word and its split row. */
  async function saveOccurrence(
    lemma: string,
    morpheme: Morpheme,
  ): Promise<Occurrence> {
    const words = database.repository(Word);
    const word = await words.save(
      words.create({ lemma, partOfSpeech: "noun" }),
    );
    const splits = database.repository(WordMorpheme);
    const wordMorpheme = await splits.save(
      splits.create({
        morphemeId: morpheme.id,
        position: 1,
        split: 0,
        wordId: word.id,
      }),
    );

    return { word, wordMorpheme };
  }

  /** Assigns a word morpheme to a sense. */
  async function assign(
    wordMorpheme: WordMorpheme,
    sense: MorphemeSense,
  ): Promise<MorphemeSenseMember> {
    const members = database.repository(MorphemeSenseMember);

    return members.save(
      members.create({ senseId: sense.id, wordMorphemeId: wordMorpheme.id }),
    );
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
      "truncate table morpheme_sense_members, morpheme_senses, word_morphemes, morphemes, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips an induced sense with its definition, provenance and selected parts of speech", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const senses = database.repository(MorphemeSense);

    const saved = await senses.save(
      senses.create({
        definition: "one who performs the action of the root verb",
        inducedModel: "fixture-model",
        inducedVersion: "1",
        morphemeId: er.id,
        position: 0,
        selectedPartsOfSpeech: ["verb"],
      }),
    );
    const found = await senses.findOneByOrFail({ id: saved.id });

    expect(found).toMatchObject({
      definition: "one who performs the action of the root verb",
      inducedModel: "fixture-model",
      inducedVersion: "1",
      morphemeId: er.id,
      position: 0,
      selectedPartsOfSpeech: ["verb"],
    });
  });

  it("stores a sense with no definition until one is induced", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const senses = database.repository(MorphemeSense);
    const saved = await senses.save(
      senses.create({
        morphemeId: er.id,
        position: 0,
        selectedPartsOfSpeech: [],
      }),
    );

    await expect(
      senses.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      definition: null,
      inducedModel: null,
      inducedVersion: null,
    });
  });

  it("requires a sense to name its morpheme and its selected parts of speech", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const senses = database.repository(MorphemeSense);

    await expect(
      database.dataSource.query(
        "insert into morpheme_senses (position, selected_parts_of_speech) values (0, '{}')",
      ),
    ).rejects.toThrow(/morpheme_id/u);
    await expect(
      database.dataSource.query(
        "insert into morpheme_senses (morpheme_id, position) values ($1, 0)",
        [er.id],
      ),
    ).rejects.toThrow(/selected_parts_of_speech/u);
    await expect(senses.count()).resolves.toBe(0);
  });

  it("rejects a second sense of a morpheme at the same position", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const ing = await saveMorpheme("ing");

    await saveSense(er, 0, "one who does");
    await saveSense(ing, 0, "the act of");

    await expect(saveSense(er, 0, "more than")).rejects.toThrow(
      /morpheme_senses_morpheme_position/u,
    );
  });

  it("lets an upsert by morpheme and position update the sense in place", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const saved = await saveSense(er, 1, "provisional");

    await database.repository(MorphemeSense).upsert(
      {
        definition: "more",
        morphemeId: er.id,
        position: 1,
        selectedPartsOfSpeech: ["adjective"],
      },
      ["morphemeId", "position"],
    );

    await expect(database.repository(MorphemeSense).count()).resolves.toBe(1);
    await expect(
      database.repository(MorphemeSense).findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      definition: "more",
      selectedPartsOfSpeech: ["adjective"],
    });
  });

  it("assigns a word morpheme to the sense it realizes and reads it back", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const agent = await saveSense(er, 0, "one who does");
    const { wordMorpheme } = await saveOccurrence("baker", er);

    const saved = await assign(wordMorpheme, agent);
    const found = await database.repository(MorphemeSenseMember).findOneOrFail({
      relations: { sense: true, wordMorpheme: true },
      where: { id: saved.id },
    });

    expect(found.sense?.definition).toBe("one who does");
    expect(found.wordMorpheme?.id).toBe(wordMorpheme.id);
  });

  it("assigns a word morpheme to exactly one sense", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const agent = await saveSense(er, 0, "one who does");
    const comparative = await saveSense(er, 1, "more");
    const { wordMorpheme } = await saveOccurrence("baker", er);

    await assign(wordMorpheme, agent);

    await expect(assign(wordMorpheme, comparative)).rejects.toThrow(
      /morpheme_sense_members_word_morpheme/u,
    );
  });

  it("requires a member to name its word morpheme", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const agent = await saveSense(er, 0, "one who does");

    await expect(
      database.dataSource.query(
        "insert into morpheme_sense_members (sense_id) values ($1)",
        [agent.id],
      ),
    ).rejects.toThrow(/word_morpheme_id/u);
  });

  it("lets an upsert by word morpheme move an occurrence to another sense", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const agent = await saveSense(er, 0, "one who does");
    const comparative = await saveSense(er, 1, "more");
    const { wordMorpheme } = await saveOccurrence("baker", er);

    await assign(wordMorpheme, agent);
    await database
      .repository(MorphemeSenseMember)
      .upsert({ senseId: comparative.id, wordMorphemeId: wordMorpheme.id }, [
        "wordMorphemeId",
      ]);

    await expect(
      database.repository(MorphemeSenseMember).count(),
    ).resolves.toBe(1);
    await expect(
      database.repository(MorphemeSenseMember).findOneByOrFail({
        wordMorphemeId: wordMorpheme.id,
      }),
    ).resolves.toMatchObject({ senseId: comparative.id });
  });

  it("deletes members with their sense and keeps the word morpheme", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const agent = await saveSense(er, 0, "one who does");
    const { wordMorpheme } = await saveOccurrence("baker", er);

    await assign(wordMorpheme, agent);
    await database.repository(MorphemeSense).delete({ id: agent.id });

    await expect(
      database.repository(MorphemeSenseMember).count(),
    ).resolves.toBe(0);
    await expect(
      database.repository(WordMorpheme).countBy({ id: wordMorpheme.id }),
    ).resolves.toBe(1);
  });

  it("deletes members with their word and keeps the sense", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");
    const agent = await saveSense(er, 0, "one who does");
    const { word, wordMorpheme } = await saveOccurrence("baker", er);

    await assign(wordMorpheme, agent);
    await database.repository(Word).delete({ id: word.id });

    await expect(
      database.repository(MorphemeSenseMember).count(),
    ).resolves.toBe(0);
    await expect(
      database.repository(MorphemeSense).countBy({ id: agent.id }),
    ).resolves.toBe(1);
  });

  it("deletes a morpheme's senses with the morpheme", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");

    await saveSense(er, 0, "one who does");
    await database.repository(Morpheme).delete({ id: er.id });

    await expect(database.repository(MorphemeSense).count()).resolves.toBe(0);
  });

  it("indexes the first 1024 dimensions of each induced sense's embedding", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ indexdef: string }[]>(
      "select indexdef from pg_indexes where schemaname = 'sempientor' and indexname = 'morpheme_senses_embedding_slice'",
    );

    expect(rows[0]?.indexdef).toMatch(
      /USING hnsw .*l2_normalize.*subvector\(embedding, 1, 1024\).*halfvec\(1024\).*halfvec_cosine_ops/u,
    );
  });

  it("drops and restores the centroid columns around senses that stay", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er");

    await saveSense(er, 0, "one who does");

    const migration = new Migration1797331200456();
    const runner = database.dataSource.createQueryRunner();

    await runner.connect();

    try {
      await migration.down(runner);

      await expect(database.repository(MorphemeSense).count()).resolves.toBe(1);

      await migration.up(runner);

      const rows = await database.dataSource.query<
        { embedding_model: null | string; empty: boolean }[]
      >(
        "select embedding is null as empty, embedding_model from morpheme_senses",
      );

      expect(rows).toStrictEqual([{ embedding_model: null, empty: true }]);
    } finally {
      await runner.release();
    }
  });
});
