import { glob, readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../testing/line-files";
import { IngestionModule } from "../../../ingestion/ingestion.module";
import { IngestionService } from "../../../ingestion/ingestion.service";
import { MorphemizeModule } from "../../morphemize.module";
import { MorphemizeService } from "../../morphemize.service";

import { DiscoverAffixesModule } from "./discover-affixes.module";
import { DiscoverAffixesService } from "./discover-affixes.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { MigrationInterface } from "typeorm";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine fixture entries the lexicon is built from. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures",
);
const FIXTURE_FILES = [
  "english-lexicon.jsonl",
  "morphemization-lexicon.jsonl",
  "affix-sense-lexicon.jsonl",
  "composition-lexicon.jsonl",
  "affix-entry-lexicon.jsonl",
];

/** Plain words that make `-tion`, `-etry` and `-ness` shared. */
const ADDED_WORDS = [
  "nation",
  "station",
  "motion",
  "notion",
  "poetry",
  "geometry",
  "symmetry",
  "kindness",
  "darkness",
  "dark",
  "happiness",
];

/** A stored affix without its generated columns. */
interface AffixRow {
  attested: boolean;
  form: string;
  kind: string;
  language: string;
  word_count: number;
}

/** Lemmas and their parts of speech: the whole lexicon of these tests. */
const LEXICON: [string, string][] = [
  ["bake", "verb"],
  ["baker", "noun"],
  ["baked", "verb"],
  ["hope", "noun"],
  ["hop", "verb"],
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
];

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

describe(DiscoverAffixesService, () => {
  let database: DatabaseTestingModule;
  let discover: DiscoverAffixesService;
  let lexicon: IngestionService;
  let morphemize: MorphemizeService;

  /** The lines of a fixture file. */
  async function readLines(file: string): Promise<string[]> {
    const text = await readFile(path.join(FIXTURES, file), "utf8");

    return text.split("\n").filter(Boolean);
  }

  /** A stream of `lines`. */
  function streamOf(lines: string[]): Readable {
    return Readable.from(lines.map((line) => `${line}\n`));
  }

  /** Inserts one word row per lemma, as plain nouns. */
  async function addWords(lemmas: string[], language = "en"): Promise<void> {
    await database.dataSource.query(
      `insert into words (language, lemma, part_of_speech)
       select $1, lemma, 'noun' from unnest($2::text[]) as lemma`,
      [language, lemmas],
    );
  }

  /** Every affix, every column, in a stable order. */
  async function affixRows(): Promise<unknown[]> {
    return database.dataSource.query(
      "select * from affixes order by language, kind, form",
    );
  }

  /** Every link, with its word and affix named, every column, in a stable order. */
  async function linkRows(): Promise<unknown[]> {
    return database.dataSource.query(
      `select wa.*, w.lemma, a.form, a.kind
         from word_affixes wa
         join words w on w.id = wa.word_id
         join affixes a on a.id = wa.affix_id
        order by w.lemma, w.part_of_speech, a.kind, a.form`,
    );
  }

  /** One affix by its natural key, undefined when there is none. */
  async function affixOf(
    form: string,
    kind: string,
    language = "en",
  ): Promise<(AffixRow & { id: string }) | undefined> {
    const rows = await database.dataSource.query<(AffixRow & { id: string })[]>(
      `select id, language, form, kind, word_count::int as word_count, attested
         from affixes where language = $1 and form = $2 and kind::text = $3`,
      [language, form, kind],
    );

    return rows[0];
  }

  /** The stem links of one affix as `[lemma, stem, stem word's lemma]`, ordered by lemma. */
  async function stemsOf(
    form: string,
    kind: string,
  ): Promise<[string, string, null | string][]> {
    const rows = await database.dataSource.query<
      { lemma: string; stem: string; stem_lemma: null | string }[]
    >(
      `select w.lemma, wa.stem, s.lemma as stem_lemma
         from word_affixes wa
         join affixes a on a.id = wa.affix_id
         join words w on w.id = wa.word_id
         left join words s on s.id = wa.stem_word_id
        where a.form = $1 and a.kind::text = $2
        order by w.lemma, w.part_of_speech`,
      [form, kind],
    );

    return rows.map(({ lemma, stem, stem_lemma }) => [lemma, stem, stem_lemma]);
  }

  /** The migration that moves affix parts onto affixes, loaded from its file. */
  async function partsMigration(): Promise<MigrationInterface> {
    const [pattern] = SEMPIENTOR_DATABASE_MIGRATIONS;
    const files: string[] = [];

    for await (const found of glob(
      pattern.replace("*-migration", "1797244800321-migration"),
    )) {
      files.push(found);
    }

    const { Migration1797244800321 } = (await import(files[0] ?? "")) as {
      Migration1797244800321: new () => MigrationInterface;
    };

    return new Migration1797244800321();
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule, MorphemizeModule, DiscoverAffixesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    discover = database.module.get(DiscoverAffixesService);
    lexicon = database.module.get(IngestionService);
    morphemize = database.module.get(MorphemizeService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    const files = await Promise.all(
      FIXTURE_FILES.map(async (file) => readLines(file)),
    );
    const lines = files.flat();

    await database.dataSource.query(
      "truncate table surveys, ingestion_checkpoints, affixes, morphemes, senses, pronunciations, words cascade",
    );
    await lexicon.ingestFile(await writeStreamFile(streamOf(lines), "jsonl"));
    await addWords(ADDED_WORDS);
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("writes identical rows, ids and timestamps included, when it runs twice", async () => {
    expect.hasAssertions();

    const first = await discover.discoverAffixes();
    const affixes = await affixRows();
    const links = await linkRows();
    const second = await discover.discoverAffixes();

    expect(first.affixes).toBeGreaterThan(0);
    expect(second).toStrictEqual(first);
    await expect(affixRows()).resolves.toStrictEqual(affixes);
    await expect(linkRows()).resolves.toStrictEqual(links);
  });

  it("records -tion and -etry with the words that share them", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(affixOf("tion", "suffix")).resolves.toMatchObject({
      word_count: 4,
    });
    await expect(affixOf("etry", "suffix")).resolves.toMatchObject({
      word_count: 3,
    });
    await expect(stemsOf("etry", "suffix")).resolves.toStrictEqual(
      ["geometry", "poetry", "symmetry"].map((word) => [
        word,
        word.slice(0, -4),
        null,
      ]),
    );
  });

  it("counts a lemma once however many entries spell it, and links each entry", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      word_count: 8,
    });
    await expect(stemsOf("un", "prefix")).resolves.toHaveLength(10);
  });

  it("links a word to the word spelled as its stem, and to none when no word is", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(stemsOf("ness", "suffix")).resolves.toStrictEqual([
      ["darkness", "dark", "dark"],
      ["happiness", "happiness".slice(0, -4), null],
      ["kindness", "kind", "kind"],
    ]);
    await expect(stemsOf("un", "prefix")).resolves.toContainEqual([
      "unwrap",
      "wrap",
      "wrap",
    ]);
  });

  it("strips letters only, so a silent-e stem is left without a stem word", async () => {
    expect.hasAssertions();

    await addWords(["baker", "bake"]);
    await discover.discoverAffixes();

    // `baker` leaves `bak`, not `bake`, so no stem word is linked: a known recall gap.
    await expect(stemsOf("er", "suffix")).resolves.toContainEqual([
      "baker",
      "bak",
      null,
    ]);
  });

  it("scans only single-token lowercase words of letters", async () => {
    expect.hasAssertions();

    await addWords(["Nation", "sea-station", "ice station", "tion9"]);
    await discover.discoverAffixes();

    const forms = await database.dataSource.query<{ form: string }[]>(
      "select form from affixes where form !~ '^[a-z]+$'",
    );

    expect(forms).toStrictEqual([]);
    await expect(affixOf("tion", "suffix")).resolves.toMatchObject({
      word_count: 4,
    });
  });

  it("marks an affix attested when Wiktionary has an entry for it, and not otherwise", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
    });
    await expect(affixOf("etry", "suffix")).resolves.toMatchObject({
      attested: false,
    });
    await expect(affixOf("tion", "suffix")).resolves.toMatchObject({
      attested: false,
    });
  });

  it("marks an affix attested when a morphemization part declares it, and flips it back when none does", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "delete from words where part_of_speech in ('prefix', 'suffix')",
    );
    await morphemize.morphemizeFile(
      await writeStreamFile(
        streamOf(await readLines("morphemization-lexicon.jsonl")),
        "jsonl",
      ),
    );
    await database.dataSource.query("update affixes set attested = false");
    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
    });
    await expect(affixOf("tion", "suffix")).resolves.toMatchObject({
      attested: false,
    });

    await database.dataSource.query(
      `delete from morphemization_parts p using affixes a
        where a.id = p.affix_id and a.form = 'un'`,
    );
    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: false,
    });
  });

  it("does not read the morphemes for an affix, so a prefix or suffix morpheme attests nothing", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "delete from words where part_of_speech in ('prefix', 'suffix')",
    );
    await database.dataSource.query(
      `insert into morphemes (language, form, kind) values ('en', 'ness', 'suffix')`,
    );
    await discover.discoverAffixes();

    await expect(affixOf("ness", "suffix")).resolves.toMatchObject({
      attested: false,
    });
  });

  it("keeps the id of an affix that already exists and takes over its count and attestation", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `insert into affixes (language, form, kind, attested, word_count)
       values ('en', 'etry', 'suffix', true, 99)`,
    );

    const before = await affixOf("etry", "suffix");

    await discover.discoverAffixes();

    await expect(affixOf("etry", "suffix")).resolves.toStrictEqual({
      attested: false,
      form: "etry",
      id: before?.id,
      kind: "suffix",
      language: "en",
      word_count: 3,
    });
  });

  it("drops the affixes and links that no longer meet a raised minimum", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const tion = await affixOf("tion", "suffix");

    await discover.discoverAffixes({ minimumWords: 4 });

    await expect(affixOf("etry", "suffix")).resolves.toBeUndefined();
    await expect(affixOf("tion", "suffix")).resolves.toMatchObject({
      id: tion?.id,
      word_count: 4,
    });
    await expect(stemsOf("etry", "suffix")).resolves.toStrictEqual([]);

    const thin = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from affixes where word_count < 4",
    );

    expect(Number(thin[0]?.count)).toBe(0);
  });

  it("honours the minimum affix length", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes({ minimumAffixLength: 4 });

    const short = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from affixes where length(form) < 4",
    );

    expect(Number(short[0]?.count)).toBe(0);
    await expect(affixOf("tion", "suffix")).resolves.toMatchObject({
      word_count: 4,
    });
    await expect(affixOf("un", "prefix")).resolves.toBeUndefined();
  });

  it("honours the minimum stem length, recounting the words an affix leaves too short a stem", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();
    await discover.discoverAffixes({ minimumStemLength: 3 });

    await expect(affixOf("tion", "suffix")).resolves.toBeUndefined();
    await expect(affixOf("etry", "suffix")).resolves.toMatchObject({
      word_count: 2,
    });
    await expect(stemsOf("etry", "suffix")).resolves.toStrictEqual(
      ["geometry", "symmetry"].map((word) => [word, word.slice(0, -4), null]),
    );

    const short = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from word_affixes where length(stem) < 3",
    );

    expect(Number(short[0]?.count)).toBe(0);
  });

  it("scans one language and leaves another's affixes alone", async () => {
    expect.hasAssertions();

    await addWords(["nation", "station", "action"], "fr");
    await discover.discoverAffixes();

    const english = await affixOf("tion", "suffix");

    await expect(affixOf("tion", "suffix", "fr")).resolves.toBeUndefined();

    await discover.discoverAffixes({ language: "fr" });

    await expect(affixOf("tion", "suffix", "fr")).resolves.toMatchObject({
      word_count: 3,
    });
    await expect(affixOf("etry", "suffix", "fr")).resolves.toBeUndefined();
    await expect(affixOf("tion", "suffix")).resolves.toStrictEqual(english);
  });

  it("takes the place of an affix a morphemize run left, keeping its id", async () => {
    expect.hasAssertions();

    await morphemize.morphemizeFile(
      await writeStreamFile(
        streamOf(await readLines("morphemization-lexicon.jsonl")),
        "jsonl",
      ),
    );

    const declared = await affixOf("un", "prefix");

    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
      id: declared?.id,
      word_count: 8,
    });
  });

  it("keeps an affix that carries a sense, with its id and a recomputed count, but not its links", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const etry = await affixOf("etry", "suffix");

    await database.dataSource.query(
      "insert into morpheme_senses (affix_id, position) values ($1, 0)",
      [etry?.id],
    );
    await discover.discoverAffixes({ minimumWords: 4 });

    await expect(affixOf("etry", "suffix")).resolves.toMatchObject({
      id: etry?.id,
      word_count: 3,
    });
    await expect(stemsOf("etry", "suffix")).resolves.toStrictEqual([]);

    const senses = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from morpheme_senses where affix_id = $1",
      [etry?.id],
    );

    expect(Number(senses[0]?.count)).toBe(1);
    await expect(affixOf("ness", "suffix")).resolves.toBeUndefined();
  });

  it("keeps an affix a candidate was composed from, so a survey's parts never lose it", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const etry = await affixOf("etry", "suffix");

    await database.dataSource.query(
      "insert into surveys (kind, parameters) values ('morphological', '{}')",
    );
    await database.dataSource.query(
      "insert into candidates (survey_id, form) select id, 'unkind' from surveys",
    );
    await database.dataSource.query(
      "insert into candidate_parts (candidate_id, affix_id, position) select id, $1, 0 from candidates",
      [etry?.id],
    );
    await discover.discoverAffixes({ minimumWords: 4 });

    await expect(affixOf("etry", "suffix")).resolves.toMatchObject({
      id: etry?.id,
    });
    await expect(affixOf("ness", "suffix")).resolves.toBeUndefined();
  });

  it("keeps an affix a part declared attested through the parts migration, then lets discovery recompute it", async () => {
    expect.hasAssertions();

    const migration = await partsMigration();

    await database.dataSource.query(
      "delete from words where part_of_speech in ('prefix', 'suffix')",
    );
    await morphemize.morphemizeFile(
      await writeStreamFile(
        streamOf(await readLines("morphemization-lexicon.jsonl")),
        "jsonl",
      ),
    );

    const runner = database.dataSource.createQueryRunner();

    await runner.connect();

    try {
      await migration.down(runner);
      await runner.query(
        `insert into morphemes (language, form, kind) values ('en', 'ness', 'suffix')`,
      );
      await runner.query("update affixes set attested = false");
      await migration.up(runner);
    } finally {
      await runner.release();
    }

    await expect(affixOf("ness", "suffix")).resolves.toMatchObject({
      attested: true,
    });
    await expect(
      database.dataSource.query(
        "select 1 from morphemes where kind in ('prefix', 'suffix')",
      ),
    ).resolves.toStrictEqual([]);

    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
    });
    await expect(affixOf("ness", "suffix")).resolves.toMatchObject({
      attested: false,
    });
  });

  it("keeps an affix with a part attested after the migration, then morphemize, then discover-affixes", async () => {
    expect.hasAssertions();

    const migration = await partsMigration();
    const lines = await readLines("morphemization-lexicon.jsonl");

    await database.dataSource.query(
      "delete from words where part_of_speech in ('prefix', 'suffix')",
    );
    await morphemize.morphemizeFile(
      await writeStreamFile(streamOf(lines), "jsonl"),
    );

    const runner = database.dataSource.createQueryRunner();

    await runner.connect();

    try {
      await migration.down(runner);
      await runner.query("update affixes set attested = false");
      await migration.up(runner);
    } finally {
      await runner.release();
    }

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
    });

    // The regeneration order the migration names: morphemize, then discover-affixes.
    await morphemize.morphemizeFile(
      await writeStreamFile(streamOf(lines), "jsonl"),
    );
    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
    });
  });

  it("keeps a declared affix below the minimum, so the next morphemize run finds its id", async () => {
    expect.hasAssertions();

    const lines = await readLines("morphemization-lexicon.jsonl");

    await morphemize.morphemizeFile(
      await writeStreamFile(streamOf(lines), "jsonl"),
    );

    const declared = await affixOf("un", "prefix");

    await discover.discoverAffixes({ minimumWords: 100 });

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
      id: declared?.id,
    });
    await expect(stemsOf("un", "prefix")).resolves.toStrictEqual([]);
    await expect(
      morphemize.morphemizeFile(
        await writeStreamFile(streamOf(lines), "jsonl"),
      ),
    ).resolves.toMatchObject({ decomposed: expect.any(Number) as number });
    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      id: declared?.id,
    });
  });

  it("reports an empty summary for a language with no words", async () => {
    expect.hasAssertions();

    await expect(
      discover.discoverAffixes({ language: "xx" }),
    ).resolves.toStrictEqual({
      affixes: 0,
      attested: 0,
      linkedStems: 0,
      links: 0,
      prefixes: 0,
      removed: 0,
      suffixes: 0,
      topAffixes: [],
      words: 0,
    });
  });

  it("reports the ten affixes with the most words, each with its kind, count and attestation", async () => {
    expect.hasAssertions();

    const { topAffixes } = await discover.discoverAffixes();
    const expected = await database.dataSource.query<
      {
        attested: boolean;
        form: string;
        kind: string;
        wordCount: number;
      }[]
    >(
      `select form, kind::text as kind, word_count::int as "wordCount", attested
         from affixes where language = 'en'
        order by word_count desc, form, kind limit 10`,
    );

    expect(topAffixes).toHaveLength(10);
    expect(topAffixes).toStrictEqual(expected);
  });

  it("reports each chunk of links and commits the affixes before them, so a rerun heals an interrupted run", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const complete = await linkRows();
    const chunks: string[] = [];

    await database.dataSource.query("delete from word_affixes");

    let seen = 0;

    await expect(
      discover.discoverAffixes({}, () => {
        seen += 1;

        if (seen === 3) {
          throw new Error("interrupted");
        }
      }),
    ).rejects.toThrow("interrupted");

    const interrupted = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from word_affixes",
    );

    expect(Number(interrupted[0]?.count)).toBeGreaterThan(0);
    expect(Number(interrupted[0]?.count)).toBeLessThan(complete.length);

    await discover.discoverAffixes({}, ({ kind, letter }) => {
      chunks.push(`${kind}:${letter}`);
    });

    expect(chunks).toContain("prefix:u");
    expect(chunks).toContain("suffix:n");
    await expect(linkRows()).resolves.toHaveLength(complete.length);
  });

  it("refuses a minimum that is not a positive whole number", async () => {
    expect.hasAssertions();

    await expect(discover.discoverAffixes({ minimumWords: 0 })).rejects.toThrow(
      "minimumWords",
    );
    await expect(
      discover.discoverAffixes({ minimumStemLength: 1.5 }),
    ).rejects.toThrow("minimumStemLength");
  });

  describe("real splits", () => {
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
    ): Promise<
      undefined | { id: string; inWiktionary: boolean; wordCount: number }
    > {
      const rows = await database.dataSource.query<
        { id: string; inWiktionary: boolean; wordCount: number }[]
      >(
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
            database.dataSource.query(`select * from ${table} order by id`),
        ),
      );
    }

    beforeEach(async () => {
      await database.dataSource.query(
        "truncate table affixes, morphemes, morpheme_forms, words cascade",
      );
      await database.dataSource.query(
        `insert into words (language, lemma, part_of_speech)
         select 'en', l, p from unnest($1::text[], $2::text[]) as t(l, p)`,
        [LEXICON.map(([lemma]) => lemma), LEXICON.map(([, part]) => part)],
      );
      // Wiktionary lists happiness as happy + ness, and declares -s.
      await database.dataSource.query(
        `with happy as (select id from words where lemma = 'happy'),
              root as (
                insert into morpheme_forms (form, kind, in_wiktionary, word_id)
                select 'happy', 'root', true, id from happy returning id),
              affix as (
                insert into morpheme_forms (form, kind, in_wiktionary)
                values ('ness', 'suffix', true), ('s', 'suffix', true)
                returning id, form),
              word as (select id from words where lemma = 'happiness')
         insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
         select word.id, 1, 0, root.id, true from word, root
         union all
         select word.id, 1, 1, affix.id, true from word, affix where affix.form = 'ness'`,
      );
    });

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

    it("gives happiness one split even though its etymology lists it", async () => {
      expect.hasAssertions();

      await discover.discoverAffixes();

      const rows = await splitsOf("happiness");

      expect(rows).toHaveLength(2);
      expect(rows.every((row) => row.inWiktionary && row.split === 1)).toBe(
        true,
      );
      await expect(formOf("happy", "root")).resolves.toMatchObject({
        inWiktionary: true,
      });
    });

    it("drops one-letter junk and keeps -s because Wiktionary declares it", async () => {
      expect.hasAssertions();

      await discover.discoverAffixes();

      await expect(formOf("e", "suffix")).resolves.toBeUndefined();
      await expect(formOf("d", "suffix")).resolves.toBeUndefined();
      await expect(formOf("s", "prefix")).resolves.toBeUndefined();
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

    it("changes nothing when it runs twice", async () => {
      expect.hasAssertions();

      await discover.discoverAffixes();

      const first = await newRows();

      await discover.discoverAffixes();
      await discover.discoverAffixes();

      await expect(newRows()).resolves.toStrictEqual(first);
    });
  });
});
