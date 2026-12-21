import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { MorphemizeWordModule } from "./morphemize-word.module";
import { MorphemizeWordService } from "./morphemize-word.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** One dictionary entry of the hand-built lexicon: senses in dictionary order. */
interface Entry {
  readonly glosses: string[];
  readonly language?: string;
  readonly lemma: string;
  readonly partOfSpeech: string;
}

/** The hand-built dictionary, disclosed as synthetic test input. */
const ENTRIES: Entry[] = [
  {
    glosses: ["Feeling pleasure.", "Fortunate."],
    lemma: "happy",
    partOfSpeech: "adj",
  },
  {
    glosses: ["The state of being happy."],
    lemma: "happiness",
    partOfSpeech: "noun",
  },
  { glosses: ["Not happy."], lemma: "unhappy", partOfSpeech: "adj" },
  {
    glosses: ["To feel strong dislike for."],
    lemma: "hate",
    partOfSpeech: "verb",
  },
  { glosses: ["A head covering."], lemma: "hat", partOfSpeech: "noun" },
  { glosses: ["That can be done."], lemma: "doable", partOfSpeech: "adj" },
  { glosses: ["To reverse doing."], lemma: "undo", partOfSpeech: "verb" },
  { glosses: ["Able to be undone."], lemma: "undoable", partOfSpeech: "adj" },
  { glosses: [], lemma: "kind", partOfSpeech: "adj" },
  { glosses: ["Relating to a suffix."], lemma: "ness", partOfSpeech: "suffix" },
  { glosses: ["To look at words."], lemma: "read", partOfSpeech: "verb" },
  { glosses: ["An advertisement."], lemma: "ad", partOfSpeech: "noun" },
  {
    glosses: ["The quality of being kind."],
    lemma: "kindness",
    partOfSpeech: "noun",
  },
  { glosses: ["Cruelty."], lemma: "unkindness", partOfSpeech: "noun" },
  { glosses: ["Ill."], lemma: "unwell", partOfSpeech: "adj" },
  { glosses: ["A metalworker."], lemma: "Smith", partOfSpeech: "noun" },
  {
    glosses: ["Content."],
    language: "fr",
    lemma: "happy",
    partOfSpeech: "adj",
  },
];

/** Discovered affixes: form, kind, bearing words, induced definitions. */
const AFFIXES = [
  { definitions: ["not", "reversal"], form: "un", kind: "prefix", words: 4 },
  { definitions: ["state of being"], form: "ness", kind: "suffix", words: 3 },
  { definitions: [null], form: "ing", kind: "suffix", words: 2 },
  { definitions: [], form: "able", kind: "suffix", words: 0 },
  { definitions: [], form: "re", kind: "prefix", words: 0 },
  { definitions: [], form: "ad", kind: "suffix", words: 0 },
] as const;

describe(MorphemizeWordService, () => {
  let database: DatabaseTestingModule;
  let service: MorphemizeWordService;

  /** The one value of an insert that returns `id`. */
  async function one(sql: string, parameters: unknown[]): Promise<string> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      sql,
      parameters,
    );

    return rows[0]?.id ?? "";
  }

  /** States that `word` splits into the morphemes, in word order, as Wiktionary lists it. */
  async function state(
    lemma: string,
    morphemes: { form: string; kind: string }[],
  ): Promise<void> {
    for (const [position, { form, kind }] of morphemes.entries()) {
      await database.dataSource.query(
        `insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
         select w.id, 0, $2, m.id, true from words w, morphemes m
          where w.lemma = $1 and w.language = 'en'
            and m.language = 'en' and m.form = $3 and m.kind::text = $4`,
        [lemma, position, form, kind],
      );
    }
  }

  /** Builds the lexicon, the affixes with their senses, and stated readings. */
  async function seed(): Promise<void> {
    for (const entry of ENTRIES) {
      const word = await one(
        `insert into words (language, lemma, part_of_speech, etymology_number)
         values ($1, $2, $3, 0) returning id`,
        [entry.language ?? "en", entry.lemma, entry.partOfSpeech],
      );

      for (const [position, gloss] of entry.glosses.entries()) {
        await one(
          "insert into senses (word_id, position, gloss) values ($1, $2, $3) returning id",
          [word, position, gloss],
        );
      }
    }

    for (const form of ["happy", "doable", "kind", "well"]) {
      await one(
        "insert into morphemes (form, kind, language) values ($1, 'root', 'en') returning id",
        [form],
      );
    }

    for (const affix of AFFIXES) {
      const id = await one(
        `insert into morphemes (form, kind, language, word_count)
         values ($1, $2, 'en', $3) returning id`,
        [affix.form, affix.kind, affix.words],
      );

      if (affix.words > 0) {
        await one(
          `insert into morpheme_speech_parts (morpheme_id, part_of_speech, word_count)
           values ($1, 'noun', $2) returning id`,
          [id, affix.words],
        );
      }

      for (const [position, definition] of affix.definitions.entries()) {
        await one(
          `insert into morpheme_senses (morpheme_id, position, definition, selected_parts_of_speech)
           values ($1, $2, $3, '{}') returning id`,
          [id, position, definition],
        );
      }
    }

    await state("unhappy", [
      { form: "un", kind: "prefix" },
      { form: "happy", kind: "root" },
    ]);
    // `un` is borne by four words and `able` by none, which ranks `un+doable` first.
    await state("undoable", [
      { form: "un", kind: "prefix" },
      { form: "doable", kind: "root" },
    ]);

    await state("unkindness", [
      { form: "un", kind: "prefix" },
      { form: "kind", kind: "root" },
      { form: "ness", kind: "suffix" },
    ]);
    await state("unwell", [
      { form: "un", kind: "prefix" },
      { form: "well", kind: "root" },
    ]);
    await state("happiness", [
      { form: "happy", kind: "root" },
      { form: "ness", kind: "suffix" },
    ]);
    // One of `un`'s four words, so the count reads the sense's members.
    await database.dataSource.query(
      `insert into morpheme_sense_members (word_morpheme_id, sense_id)
       select wm.id, s.id
         from word_morphemes wm
         join words w on w.id = wm.word_id
         join morphemes a on a.id = wm.morpheme_id
         join morpheme_senses s on s.morpheme_id = a.id and s.position = 0
        where w.lemma = 'unhappy' and a.form = 'un' and a.kind = 'prefix'`,
    );
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [MorphemizeWordModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(MorphemizeWordService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table morphemes, senses, words cascade",
    );
    await seed();
  });

  afterAll(async () => {
    await database.close();
  });

  describe("an attested word", () => {
    it("flags it attested and returns its senses, with its stated reading", async () => {
      const result = await service.morphemizeWord({ word: "unhappy" });

      expect(result.attested).toBe(true);
      expect(result.attestedSenses.map(({ gloss }) => gloss)).toStrictEqual([
        "Not happy.",
      ]);
      expect(result.sequencesFound).toBe(1);

      const [sequence] = result.sequences;

      expect(sequence?.stated).toBe(true);
      expect(
        sequence?.morphemes.map(({ form, kind }) => `${kind}:${form}`),
      ).toStrictEqual(["prefix:un", "root:happy"]);
    });

    it("gives a root every dictionary sense and a prefix its induced senses", async () => {
      const result = await service.morphemizeWord({ word: "unhappy" });
      const [sequence] = result.sequences;
      const [prefix, root] = sequence?.morphemes ?? [];

      expect(prefix?.senses).toMatchObject([
        { definition: "not", members: 1, position: 0, source: "induced" },
        { definition: "reversal", members: 0, position: 1, source: "induced" },
      ]);
      expect(root?.senses).toMatchObject([
        {
          gloss: "Feeling pleasure.",
          partOfSpeech: "adj",
          position: 0,
          source: "lexicon",
        },
        { gloss: "Fortunate.", position: 1 },
      ]);
    });

    it("reads a simple word as one root with its senses", async () => {
      const result = await service.morphemizeWord({ word: "happy" });

      expect(result.attested).toBe(true);
      expect(result.sequences).toHaveLength(1);
      expect(result.sequences[0]?.stated).toBe(false);
      expect(result.sequences[0]?.morphemes).toHaveLength(1);
      expect(result.sequences[0]?.morphemes[0]?.senses).toHaveLength(2);
    });

    it("keeps a monosyllabic root whole, with a prefix-spelled peel below it", async () => {
      const result = await service.morphemizeWord({ word: "read" });

      expect(
        result.sequences.map(({ morphemes, stated }) => [
          morphemes.map(({ form }) => form).join("+"),
          stated,
        ]),
      ).toStrictEqual([
        ["read", false],
        ["re+ad", false],
      ]);
      expect(result.sequences[0]?.morphemes[0]?.senses).toHaveLength(1);
    });

    it("ranks a stated reading before a shorter peeled one", async () => {
      const result = await service.morphemizeWord({ word: "unkindness" });

      expect(
        result.sequences.map(({ morphemes, stated }) => [
          morphemes.map(({ form }) => form).join("+"),
          stated,
        ]),
      ).toStrictEqual([
        ["un+kind+ness", true],
        ["un+kindness", false],
      ]);
    });

    it("gives a stated root with no dictionary entry no senses", async () => {
      const result = await service.morphemizeWord({ word: "unwell" });
      const well = result.sequences[0]?.morphemes[1];

      expect(well).toMatchObject({ form: "well", kind: "root" });
      expect(well?.senses).toStrictEqual([]);
    });

    it("finds a capitalized lemma from the lowercase input", async () => {
      const result = await service.morphemizeWord({ word: "smith" });

      expect(result.attested).toBe(true);
      expect(result.attestedSenses[0]?.gloss).toBe("A metalworker.");
    });

    it("is still attested when the entry has no sense", async () => {
      const result = await service.morphemizeWord({ word: "kind" });

      expect(result.attested).toBe(true);
      expect(result.attestedSenses).toStrictEqual([]);
    });
  });

  describe("an unattested word", () => {
    it("segments a stacked derivation, fewest morphemes first", async () => {
      const result = await service.morphemizeWord({ word: "unhappiness" });

      expect(result.attested).toBe(false);
      expect(result.attestedSenses).toStrictEqual([]);
      expect(
        result.sequences.map(({ morphemes }) =>
          morphemes.map(({ form }) => form).join("+"),
        ),
      ).toStrictEqual(["un+happiness", "unhappy+ness", "un+happy+ness"]);
      expect(result.sequences.some(({ stated }) => stated)).toBe(false);
    });

    it("restores a dropped silent e and an i written for y", async () => {
      const hating = await service.morphemizeWord({ word: "hating" });
      const derived = await service.morphemizeWord({ word: "happiness" });

      expect(
        hating.sequences.map(({ morphemes }) =>
          morphemes.map(({ form }) => form).join("+"),
        ),
      ).toStrictEqual(["hate+ing", "hat+ing"]);
      expect(derived.attested).toBe(true);
      expect(
        derived.sequences.map(({ morphemes }) =>
          morphemes.map(({ form }) => form).join("+"),
        ),
      ).toStrictEqual(["happy+ness"]);
    });

    it("keeps a root with no morpheme row as a null id", async () => {
      const result = await service.morphemizeWord({ word: "hating" });
      const [sequence] = result.sequences;

      expect(sequence?.morphemes[0]).toMatchObject({
        form: "hate",
        kind: "root",
        morphemeId: null,
      });
      expect(sequence?.morphemes[1]?.morphemeId).toStrictEqual(
        expect.any(String),
      );
    });

    it("ranks an ambiguous word by affixUsage, then caps it", async () => {
      const all = await service.morphemizeWord({ word: "undoable" });
      const capped = await service.morphemizeWord({
        limit: 1,
        word: "undoable",
      });

      expect(
        all.sequences.map(({ morphemes }) =>
          morphemes.map(({ form }) => form).join("+"),
        ),
      ).toStrictEqual(["un+doable", "undo+able"]);
      expect(all.sequences.map(({ affixUsage }) => affixUsage)).toStrictEqual([
        4, 0,
      ]);
      expect(all.sequences.map(({ stated }) => stated)).toStrictEqual([
        true,
        false,
      ]);
      expect(capped.sequences).toHaveLength(1);
      expect(capped.sequencesFound).toBe(2);
      expect(capped.truncated).toBe(true);
      expect(all.truncated).toBe(false);
    });

    it("returns no sequences for a word nothing reads, and for an unknown language", async () => {
      const none = await service.morphemizeWord({ word: "unstrap" });
      const french = await service.morphemizeWord({
        language: "fr",
        word: "unhappiness",
      });

      expect(none).toMatchObject({
        attested: false,
        sequences: [],
        sequencesFound: 0,
        truncated: false,
      });
      expect(french.sequences).toStrictEqual([]);
    });

    it("reads an affix only from the discovered affixes, never from a morpheme of that kind", async () => {
      await database.dataSource.query(
        "delete from morphemes where form = 'ing' and kind = 'suffix'",
      );
      await database.dataSource.query(
        "insert into morphemes (form, kind, language) values ('ing', 'root', 'en')",
      );

      const result = await service.morphemizeWord({ word: "hating" });

      expect(result.sequences).toStrictEqual([]);
    });

    it("segments a word from affixes alone when no word of the lexicon bears them yet", async () => {
      await database.dataSource.query(
        "insert into morphemes (form, kind, language, word_count) values ('ly', 'suffix', 'en', 1)",
      );

      const result = await service.morphemizeWord({ word: "kindly" });

      expect(
        result.sequences.map(({ morphemes }) =>
          morphemes.map(({ form }) => form).join("+"),
        ),
      ).toStrictEqual(["kind+ly"]);
    });

    it("does not count an affix entry as the word being attested", async () => {
      const result = await service.morphemizeWord({ word: "ness" });

      expect(result.attested).toBe(false);
    });
  });

  describe("input and determinism", () => {
    it("normalizes case and surrounding space", async () => {
      const result = await service.morphemizeWord({ word: "  UnHappy " });

      expect(result.word).toBe("unhappy");
    });

    it.each([
      { word: "" },
      { word: "un happy" },
      { word: "happy1" },
      { word: "a".repeat(65) },
      { limit: 0, word: "happy" },
      { limit: 51, word: "happy" },
      { extra: true, word: "happy" },
    ])("rejects %j", async (input) => {
      await expect(service.morphemizeWord(input)).rejects.toBeInstanceOf(
        ZodError,
      );
    });

    it("returns the same answer twice", async () => {
      const first = await service.morphemizeWord({ word: "unhappiness" });
      const second = await service.morphemizeWord({ word: "unhappiness" });

      expect(second).toStrictEqual(first);
    });
  });
});
