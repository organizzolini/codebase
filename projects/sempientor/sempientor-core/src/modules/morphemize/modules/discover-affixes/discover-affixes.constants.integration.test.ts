import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { DiscoverAffixesModule } from "./discover-affixes.module";
import { DiscoverAffixesService } from "./discover-affixes.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Lemmas and their parts of speech: the whole lexicon of these tests. */
const LEXICON: [string, string][] = [
  ["bake", "verb"],
  ["baker", "noun"],
  ["baked", "verb"],
  ["hope", "noun"],
  ["hop", "verb"],
  ["hopeful", "adj"],
  ["bagful", "adj"],
  ["word", "noun"],
  ["sword", "noun"],
  ["run", "verb"],
  ["runner", "noun"],
  ["happy", "adj"],
  ["happier", "adj"],
  ["happiness", "noun"],
  ["dark", "adj"],
  ["darkness", "noun"],
  ["kind", "adj"],
  ["kindness", "noun"],
  ["business", "noun"],
  ["cat", "noun"],
  ["cats", "noun"],
  ["dog", "noun"],
  ["dogs", "noun"],
  ["do", "verb"],
  ["undo", "verb"],
  ["redo", "verb"],
  ["wrap", "verb"],
  ["unwrap", "verb"],
  ["write", "verb"],
  ["rewrite", "verb"],
];

/** A morpheme form as the tests read it. */
interface FormRow {
  id: string;
  inWiktionary: boolean;
  wordCount: number;
}

/** One row of a split, with the word and morpheme named. */
interface SplitRow {
  form: string;
  inWiktionary: boolean;
  kind: string;
  lemma: string;
  position: number;
  rootWord: null | string;
  split: number;
}

describe("discover affixes real splits", () => {
  let database: DatabaseTestingModule;
  let discover: DiscoverAffixesService;

  /** The splits of one word, in order. */
  async function splitsOf(lemma: string): Promise<SplitRow[]> {
    return database.dataSource.query<SplitRow[]>(
      `select w.lemma, wm.split::int as split, wm.position::int as position,
              f.form, f.kind::text as kind, wm.in_wiktionary as "inWiktionary",
              rw.lemma as "rootWord"
         from word_morphemes wm
         join words w on w.id = wm.word_id
         join morpheme_forms f on f.id = wm.morpheme_id
         left join words rw on rw.id = f.word_id
        where w.lemma = $1
        order by wm.split, wm.position`,
      [lemma],
    );
  }

  /** One morpheme form by its natural key, undefined when there is none. */
  async function formOf(
    form: string,
    kind: string,
  ): Promise<FormRow | undefined> {
    const rows = await database.dataSource.query<FormRow[]>(
      `select id, in_wiktionary as "inWiktionary", word_count::int as "wordCount"
         from morpheme_forms where language = 'en' and form = $1 and kind::text = $2`,
      [form, kind],
    );

    return rows[0];
  }

  /** The part-of-speech counts of an affix, ordered by part of speech. */
  async function speechPartsOf(
    form: string,
    kind: string,
  ): Promise<[string, number][]> {
    const rows = await database.dataSource.query<
      { count: number; part: string }[]
    >(
      `select s.part_of_speech as part, s.word_count::int as count
         from morpheme_speech_parts s
         join morpheme_forms f on f.id = s.morpheme_id
        where f.form = $1 and f.kind::text = $2
        order by s.part_of_speech`,
      [form, kind],
    );

    return rows.map(({ count, part }) => [part, count]);
  }

  /** Everything the run writes to the new tables, ids and timestamps included. */
  async function newRows(): Promise<unknown[]> {
    return Promise.all(
      ["morpheme_forms", "word_morphemes", "morpheme_speech_parts"].map(
        async (table) =>
          database.dataSource.query<unknown[]>(
            `select * from ${table} order by id`,
          ),
      ),
    );
  }

  /** Deletes the words with these lemmas. */
  async function removeWords(lemmas: string[]): Promise<void> {
    await database.dataSource.query(
      "delete from words where lemma = any($1::text[])",
      [lemmas],
    );
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [DiscoverAffixesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    discover = database.module.get(DiscoverAffixesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table affixes, morphemes, morpheme_forms, words cascade",
    );
    await database.dataSource.query(
      `insert into words (language, lemma, part_of_speech)
       select 'en', l, p from unnest($1::text[], $2::text[]) as t(l, p)`,
      [LEXICON.map(([lemma]) => lemma), LEXICON.map(([, part]) => part)],
    );
    // Wiktionary lists happiness as happy + ness and redo as re + do, and declares -s.
    await database.dataSource.query(
      `with roots as (
         insert into morpheme_forms (form, kind, in_wiktionary, word_id)
         select w.lemma, 'root', true, w.id from words w
          where w.lemma in ('happy', 'do') returning id, form),
       affixes as (
         insert into morpheme_forms (form, kind, in_wiktionary)
         values ('ness', 'suffix', true), ('s', 'suffix', true), ('re', 'prefix', true)
         returning id, form),
       splits (lemma, split, position, form, is_root) as (
         values ('happiness', 1, 0, 'happy', true), ('happiness', 1, 1, 'ness', false),
                ('redo', 1, 0, 're', false), ('redo', 1, 1, 'do', true))
       insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
       select w.id, sp.split, sp.position, coalesce(r.id, a.id), true
         from splits sp
         join words w on w.lemma = sp.lemma
         left join roots r on sp.is_root and r.form = sp.form
         left join affixes a on not sp.is_root and a.form = sp.form`,
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("links baker to bake as a split of its own", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(splitsOf("baker")).resolves.toStrictEqual([
      {
        form: "bake",
        inWiktionary: false,
        kind: "root",
        lemma: "baker",
        position: 0,
        rootWord: "bake",
        split: 1,
      },
      {
        form: "er",
        inWiktionary: false,
        kind: "suffix",
        lemma: "baker",
        position: 1,
        rootWord: null,
        split: 1,
      },
    ]);
    await expect(splitsOf("runner")).resolves.toMatchObject([
      { form: "run", rootWord: "run" },
      { form: "er" },
    ]);
  });

  it("gives happiness one split even though its etymology lists it, keeping ness declared", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const rows = await splitsOf("happiness");

    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.inWiktionary && row.split === 1)).toBe(true);
    await expect(formOf("happy", "root")).resolves.toMatchObject({
      inWiktionary: true,
    });
    await expect(formOf("ness", "suffix")).resolves.toMatchObject({
      inWiktionary: true,
    });
  });

  it("splits a prefixed word with the prefix at position zero", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(splitsOf("unwrap")).resolves.toStrictEqual([
      {
        form: "un",
        inWiktionary: false,
        kind: "prefix",
        lemma: "unwrap",
        position: 0,
        rootWord: null,
        split: 1,
      },
      {
        form: "wrap",
        inWiktionary: false,
        kind: "root",
        lemma: "unwrap",
        position: 1,
        rootWord: "wrap",
        split: 1,
      },
    ]);
    await expect(splitsOf("rewrite")).resolves.toMatchObject([
      { form: "re", position: 0, split: 1 },
      { form: "write", position: 1, rootWord: "write", split: 1 },
    ]);
    await expect(formOf("un", "prefix")).resolves.toMatchObject({
      inWiktionary: false,
      wordCount: 2,
    });
    await expect(speechPartsOf("un", "prefix")).resolves.toStrictEqual([
      ["verb", 2],
    ]);
  });

  it("reuses an etymology split that already has the prefix at position zero", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const rows = await splitsOf("redo");

    expect(
      rows.map(({ form, position, split }) => [form, position, split]),
    ).toStrictEqual([
      ["re", 0, 1],
      ["do", 1, 1],
    ]);
    expect(rows.every((row) => row.inWiktionary)).toBe(true);
    await expect(formOf("re", "prefix")).resolves.toMatchObject({
      inWiktionary: true,
      wordCount: 2,
    });
  });

  it("drops one-letter junk and keeps -s because Wiktionary declares it", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(formOf("e", "suffix")).resolves.toBeUndefined();
    await expect(formOf("d", "suffix")).resolves.toBeUndefined();
    await expect(formOf("s", "prefix")).resolves.toBeUndefined();
    await expect(splitsOf("sword")).resolves.toStrictEqual([]);
    await expect(formOf("s", "suffix")).resolves.toMatchObject({
      inWiktionary: true,
      wordCount: 2,
    });
  });

  it("counts -ness by its real splits, not by the words that end in it", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(formOf("ness", "suffix")).resolves.toMatchObject({
      wordCount: 3,
    });
    await expect(splitsOf("business")).resolves.toStrictEqual([]);
  });

  it("counts an affix's split words by their part of speech", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(speechPartsOf("er", "suffix")).resolves.toStrictEqual([
      ["adj", 1],
      ["noun", 2],
    ]);
    await expect(speechPartsOf("ness", "suffix")).resolves.toStrictEqual([
      ["noun", 3],
    ]);
  });

  it("drops an undeclared affix that fewer than minimumWords lemmas split on", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    // hopeful is hope + ful, but bagful has no stem word: one lemma is too few.
    await expect(formOf("ful", "suffix")).resolves.toBeUndefined();
    await expect(splitsOf("hopeful")).resolves.toStrictEqual([]);
    await expect(speechPartsOf("ful", "suffix")).resolves.toStrictEqual([]);
  });

  it("skips a split whose restored stem is the word itself", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "insert into morpheme_forms (form, kind, in_wiktionary) values ('e', 'suffix', true)",
    );
    await discover.discoverAffixes();

    // bak + e restores to bake, the word itself; hop + e is a real split of hope.
    await expect(splitsOf("bake")).resolves.toStrictEqual([]);
    await expect(splitsOf("write")).resolves.toStrictEqual([]);
    await expect(splitsOf("hope")).resolves.toMatchObject([
      { form: "hop", rootWord: "hop" },
      { form: "e", kind: "suffix" },
    ]);
    await expect(formOf("e", "suffix")).resolves.toMatchObject({
      inWiktionary: true,
      wordCount: 1,
    });
  });

  it("removes a split, and an affix no split uses, once its stem word is gone", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(splitsOf("runner")).resolves.toHaveLength(2);

    await removeWords(["run", "wrap", "cat", "dog"]);
    await discover.discoverAffixes();

    // runner lost its stem word, so its split goes; er is still split on elsewhere.
    await expect(splitsOf("runner")).resolves.toStrictEqual([]);
    await expect(formOf("er", "suffix")).resolves.toMatchObject({
      wordCount: 2,
    });
    // Only undo is left for un, below the minimum, so its split and form go.
    await expect(splitsOf("undo")).resolves.toStrictEqual([]);
    await expect(formOf("un", "prefix")).resolves.toBeUndefined();
    // Declared affixes stay, with no words to count.
    await expect(formOf("s", "suffix")).resolves.toMatchObject({
      inWiktionary: true,
      wordCount: 0,
    });
    await expect(speechPartsOf("s", "suffix")).resolves.toStrictEqual([]);
    await expect(formOf("re", "prefix")).resolves.toMatchObject({
      inWiktionary: true,
    });
  });

  it("keeps an affix that bears a sense when no split uses it", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const un = await formOf("un", "prefix");

    await database.dataSource.query(
      `insert into morpheme_senses (affix_id, morpheme_id, position)
       select a.id, $1, 0 from affixes a where a.form = 'un' and a.kind = 'prefix'`,
      [un?.id],
    );
    await removeWords(["wrap"]);
    await discover.discoverAffixes();

    await expect(splitsOf("undo")).resolves.toStrictEqual([]);
    await expect(formOf("un", "prefix")).resolves.toMatchObject({
      id: un?.id,
      wordCount: 0,
    });
  });

  it("splits fortyish on -ish alone, not on -yish with the stem fort", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `insert into words (language, lemma, part_of_speech)
       select 'en', l, 'adj' from unnest($1::text[]) as t(l)`,
      [["fool", "foolish", "forty", "fortyish", "fort", "to", "toyish"]],
    );
    await discover.discoverAffixes();

    // The shorter affix leaves the longer stem, so -yish is -ish with a letter of its stem.
    await expect(splitsOf("fortyish")).resolves.toStrictEqual([
      expect.objectContaining({ form: "forty", position: 0 }),
      expect.objectContaining({ form: "ish", position: 1 }),
    ]);
    await expect(formOf("yish", "suffix")).resolves.toBeUndefined();
  });

  it("changes nothing when it runs twice", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const first = await newRows();

    await discover.discoverAffixes();
    await discover.discoverAffixes();

    await expect(newRows()).resolves.toStrictEqual(first);
  });
});
