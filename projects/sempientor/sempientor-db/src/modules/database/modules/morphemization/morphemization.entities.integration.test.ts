import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Affix } from "../affixes/affixes.entities";
import { Word } from "../lexicon/lexicon.entities";

import {
  Morpheme,
  Morphemization,
  MorphemizationPart,
} from "./morphemization.entities";

import type { AffixKind } from "../affixes/affixes.entities";
import type { MorphemeKind } from "./morphemization.entities";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/**
 * Round-trips morphemes and the ordered morphemizations of attested words
 * through a throwaway Postgres migrated by the real migrations, and asserts
 * the natural keys morphemization upserts by.
 */
describe("morphemization entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a word, or the one already saved for the lemma. */
  async function saveWord(lemma: string, partOfSpeech = "noun"): Promise<Word> {
    const words = database.repository(Word);

    return words.save(words.create({ lemma, partOfSpeech }));
  }

  /** Saves an affix of a form and kind. */
  async function saveAffix(form: string, kind: AffixKind): Promise<Affix> {
    const affixes = database.repository(Affix);

    return affixes.save(affixes.create({ form, kind }));
  }

  /** Saves a morpheme of a form and kind. */
  async function saveMorpheme(
    form: string,
    kind: MorphemeKind,
    language = "en",
  ): Promise<Morpheme> {
    const morphemes = database.repository(Morpheme);

    return morphemes.save(morphemes.create({ form, kind, language }));
  }

  /** Saves a decomposed morphemization of a word into morphemes, in order. */
  async function saveDecomposition(
    word: Word,
    pieces: (Affix | Morpheme)[],
    alternative = 0,
  ): Promise<Morphemization> {
    const morphemizations = database.repository(Morphemization);

    return morphemizations.save(
      morphemizations.create({
        alternative,
        parts: pieces.map((piece, position) =>
          database
            .repository(MorphemizationPart)
            .create(
              piece instanceof Affix
                ? { affixId: piece.id, position }
                : { position, rootId: piece.id },
            ),
        ),
        status: "decomposed",
        wordId: word.id,
      }),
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
      "truncate table morphemization_parts, morphemizations, morphemes, affixes, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a morpheme with its form, kind and language", async () => {
    expect.hasAssertions();

    const saved = await saveMorpheme("un", "prefix");
    const found = await database
      .repository(Morpheme)
      .findOneByOrFail({ id: saved.id });

    expect(found).toMatchObject({ form: "un", kind: "prefix", language: "en" });
    expect(found.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/u);
  });

  it("stores each of the six kinds and refuses any other", async () => {
    expect.hasAssertions();

    for (const kind of [
      "circumfix",
      "infix",
      "interfix",
      "prefix",
      "root",
      "suffix",
    ] as const) {
      await saveMorpheme("x", kind);
    }

    await expect(database.repository(Morpheme).count()).resolves.toBe(6);
    await expect(
      database.dataSource.query(
        "insert into morphemes (form, kind) values ('x', 'combining-form')",
      ),
    ).rejects.toThrow(/invalid input value for enum/u);
  });

  it("rejects a second morpheme with the same language, form and kind", async () => {
    expect.hasAssertions();

    await saveMorpheme("er", "suffix");

    await expect(saveMorpheme("er", "suffix")).rejects.toThrow(
      /morphemes_natural_key/u,
    );
  });

  it("keeps morphemes apart by kind and language", async () => {
    expect.hasAssertions();

    await saveMorpheme("in", "prefix");
    await saveMorpheme("in", "root");
    await saveMorpheme("in", "prefix", "la");

    await expect(database.repository(Morpheme).count()).resolves.toBe(3);
  });

  it("lets an upsert by natural key leave the morpheme in place", async () => {
    expect.hasAssertions();

    const saved = await saveMorpheme("ness", "suffix");

    await database
      .repository(Morpheme)
      .upsert({ form: "ness", kind: "suffix", language: "en" }, [
        "language",
        "form",
        "kind",
      ]);

    await expect(database.repository(Morpheme).count()).resolves.toBe(1);
    await expect(
      database.repository(Morpheme).findOneByOrFail({ form: "ness" }),
    ).resolves.toMatchObject({ id: saved.id });
  });

  it("links a word to its morphemes in order", async () => {
    expect.hasAssertions();

    const word = await saveWord("unhappiness");
    const un = await saveAffix("un", "prefix");
    const happy = await saveMorpheme("happy", "root");
    const ness = await saveAffix("ness", "suffix");

    await saveDecomposition(word, [un, happy, ness]);

    const found = await database.repository(Morphemization).findOneOrFail({
      relations: { parts: { affix: true, root: true } },
      where: { wordId: word.id },
    });

    expect(found).toMatchObject({ alternative: 0, status: "decomposed" });
    expect(
      found.parts
        .toSorted((a, b) => a.position - b.position)
        .map(({ affix, position, root }) => [
          position,
          (affix ?? root)?.form,
          (affix ?? root)?.kind,
        ]),
    ).toStrictEqual([
      [0, "un", "prefix"],
      [1, "happy", "root"],
      [2, "ness", "suffix"],
    ]);
  });

  it("lets a morpheme repeat within one morphemization", async () => {
    expect.hasAssertions();

    const word = await saveWord("dodo");
    const root = await saveMorpheme("do", "root");

    await saveDecomposition(word, [root, root]);

    await expect(database.repository(MorphemizationPart).count()).resolves.toBe(
      2,
    );
  });

  it("rejects a second morpheme at the same position of a morphemization", async () => {
    expect.hasAssertions();

    const word = await saveWord("unhappiness");
    const un = await saveAffix("un", "prefix");
    const happy = await saveMorpheme("happy", "root");
    const morphemization = await saveDecomposition(word, [un]);

    await expect(
      database.repository(MorphemizationPart).insert({
        morphemizationId: morphemization.id,
        position: 0,
        rootId: happy.id,
      }),
    ).rejects.toThrow(/morphemization_parts_morphemization_position/u);
  });

  it("keeps alternative morphemizations of a word apart and rejects a repeat", async () => {
    expect.hasAssertions();

    const word = await saveWord("undoable", "adjective");
    const un = await saveAffix("un", "prefix");
    const doable = await saveMorpheme("doable", "root");
    const undo = await saveMorpheme("undo", "root");
    const able = await saveAffix("able", "suffix");

    await saveDecomposition(word, [un, doable], 0);
    await saveDecomposition(word, [undo, able], 1);

    await expect(
      database.repository(Morphemization).count({ where: { wordId: word.id } }),
    ).resolves.toBe(2);
    await expect(saveDecomposition(word, [undo], 1)).rejects.toThrow(
      /morphemizations_word_alternative/u,
    );
  });

  it("records a word the source does not decompose as unmorphemized", async () => {
    expect.hasAssertions();

    const word = await saveWord("cat");

    await database.repository(Morphemization).insert({
      status: "unmorphemized",
      wordId: word.id,
    });

    const found = await database.repository(Morphemization).findOneOrFail({
      relations: { parts: true },
      where: { wordId: word.id },
    });

    expect(found).toMatchObject({ alternative: 0, status: "unmorphemized" });
    expect(found.parts).toStrictEqual([]);
  });

  it("lets an upsert by word and alternative flip a record in place", async () => {
    expect.hasAssertions();

    const word = await saveWord("cat");

    for (const status of ["unmorphemized", "decomposed"] as const) {
      await database
        .repository(Morphemization)
        .upsert({ alternative: 0, status, wordId: word.id }, [
          "wordId",
          "alternative",
        ]);
    }

    await expect(
      database.repository(Morphemization).find(),
    ).resolves.toMatchObject([{ status: "decomposed", wordId: word.id }]);
  });

  it("lets an upsert by morphemization and position replace a part in place", async () => {
    expect.hasAssertions();

    const word = await saveWord("unhappiness");
    const un = await saveAffix("un", "prefix");
    const happy = await saveMorpheme("happy", "root");
    const morphemization = await saveDecomposition(word, [un]);

    await database.repository(MorphemizationPart).upsert(
      {
        affixId: null,
        morphemizationId: morphemization.id,
        position: 0,
        rootId: happy.id,
      },
      ["morphemizationId", "position"],
    );

    await expect(
      database.repository(MorphemizationPart).find(),
    ).resolves.toMatchObject([
      { affixId: null, position: 0, rootId: happy.id },
    ]);
  });

  it("deletes morphemizations and their parts with their word", async () => {
    expect.hasAssertions();

    const word = await saveWord("unhappiness");
    const un = await saveAffix("un", "prefix");

    await saveDecomposition(word, [un]);
    await database.repository(Word).delete({ id: word.id });

    await expect(database.repository(Morphemization).count()).resolves.toBe(0);
    await expect(database.repository(MorphemizationPart).count()).resolves.toBe(
      0,
    );
    await expect(database.repository(Affix).count()).resolves.toBe(1);
  });

  it("refuses to delete a root or an affix a morphemization uses", async () => {
    expect.hasAssertions();

    const word = await saveWord("unhappiness");
    const un = await saveAffix("un", "prefix");
    const happy = await saveMorpheme("happy", "root");

    await saveDecomposition(word, [un, happy]);

    await expect(
      database.repository(Affix).delete({ id: un.id }),
    ).rejects.toThrow(/violates RESTRICT setting of foreign key constraint/u);
    await expect(
      database.repository(Morpheme).delete({ id: happy.id }),
    ).rejects.toThrow(/violates RESTRICT setting of foreign key constraint/u);
  });

  it("indexes the root and the affix of each part for the used lookups", async () => {
    expect.hasAssertions();

    const rows: { indexname: string }[] = await database.dataSource.query(
      "select indexname from pg_indexes where indexname like 'morphemization_parts_%'",
    );

    expect(rows.map(({ indexname }) => indexname)).toStrictEqual(
      expect.arrayContaining([
        "morphemization_parts_affix_id",
        "morphemization_parts_root_id",
      ]),
    );
  });

  it("makes a part name a root or an affix and never both", async () => {
    expect.hasAssertions();

    const word = await saveWord("unhappiness");
    const un = await saveAffix("un", "prefix");
    const happy = await saveMorpheme("happy", "root");
    const morphemization = await saveDecomposition(word, [un]);

    await expect(
      database.repository(MorphemizationPart).insert({
        affixId: un.id,
        morphemizationId: morphemization.id,
        position: 1,
        rootId: happy.id,
      }),
    ).rejects.toThrow(/morphemization_parts_root_or_affix/u);
    await expect(
      database.repository(MorphemizationPart).insert({
        morphemizationId: morphemization.id,
        position: 1,
      }),
    ).rejects.toThrow(/morphemization_parts_root_or_affix/u);
  });

  it("refuses a morphemization or part with no owner", async () => {
    expect.hasAssertions();

    await expect(
      database.dataSource.query(
        "insert into morphemizations (status) values ('unmorphemized')",
      ),
    ).rejects.toThrow(/null value/u);
    await expect(
      database.dataSource.query(
        "insert into morphemization_parts (position) values (0)",
      ),
    ).rejects.toThrow(/null value/u);
  });
});
