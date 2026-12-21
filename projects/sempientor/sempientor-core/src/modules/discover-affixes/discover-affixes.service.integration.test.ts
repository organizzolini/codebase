import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CheckpointerModule } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { seedReading, seedSurvey } from "../../../testing/coinages";
import { removeLineFiles, writeStreamFile } from "../../../testing/line-files";
import { IngestionModule } from "../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../core/modules/ingestion/ingestion.service";
import { MorphemizeModule } from "../core/modules/morphemize/morphemize.module";
import { MorphemizeService } from "../core/modules/morphemize/morphemize.service";

import { DiscoverAffixesModule } from "./discover-affixes.module";
import { DiscoverAffixesService } from "./discover-affixes.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine fixture entries the lexicon is built from. */
const FIXTURES = path.join(import.meta.dirname, "../../../testing/fixtures");
const FIXTURE_FILES = [
  "wiktionary/english-lexicon.jsonl",
  "wiktionary/morphemization-lexicon.jsonl",
  "wiktionary/affix-sense-lexicon.jsonl",
  "wiktionary/composition-lexicon.jsonl",
  "wiktionary/affix-entry-lexicon.jsonl",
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

  /** Runs morphemize over the stated-splits fixture. */
  async function morphemizeStated(): Promise<void> {
    await morphemize.morphemizeFile(
      await writeStreamFile(
        streamOf(await readLines("wiktionary/morphemization-lexicon.jsonl")),
        "jsonl",
      ),
    );
  }

  /** Every affix morpheme, every column, in a stable order. */
  async function affixRows(): Promise<unknown[]> {
    return database.dataSource.query(
      `select * from morphemes where kind in ('prefix', 'suffix')
        order by language, kind, form`,
    );
  }

  /** Every split on an affix, with its word and morphemes named, every column, in a stable order. */
  async function splitRows(): Promise<unknown[]> {
    return database.dataSource.query(
      `select wm.*, w.lemma, m.form, m.kind
         from word_morphemes wm
         join words w on w.id = wm.word_id
         join morphemes m on m.id = wm.morpheme_id
        where wm.split in (
          select x.split from word_morphemes x join morphemes a on a.id = x.morpheme_id
           where x.word_id = wm.word_id and a.kind in ('prefix', 'suffix'))
        order by w.lemma, w.part_of_speech, wm.split, wm.position`,
    );
  }

  /** One affix by its natural key, undefined when there is none. */
  async function affixOf(
    form: string,
    kind: string,
    language = "en",
  ): Promise<(AffixRow & { id: string }) | undefined> {
    const rows = await database.dataSource.query<(AffixRow & { id: string })[]>(
      `select id, language, form, kind, word_count::int as word_count,
              in_wiktionary as attested
         from morphemes where language = $1 and form = $2 and kind::text = $3`,
      [language, form, kind],
    );

    return rows[0];
  }

  /** The discovered splits of one affix as `[lemma, root]`, ordered by lemma. */
  async function stemsOf(
    form: string,
    kind: string,
  ): Promise<[string, string][]> {
    const rows = await database.dataSource.query<
      { lemma: string; stem: string }[]
    >(
      `select w.lemma, r.form as stem
         from word_morphemes wa
         join morphemes a on a.id = wa.morpheme_id
         join words w on w.id = wa.word_id
         join word_morphemes wr on wr.word_id = wa.word_id and wr.split = wa.split
         join morphemes r on r.id = wr.morpheme_id and r.kind = 'root'
        where a.form = $1 and a.kind::text = $2
        order by w.lemma, w.part_of_speech`,
      [form, kind],
    );

    return rows.map(({ lemma, stem }) => [lemma, stem]);
  }

  /** How many rows a query counts. */
  async function countOf(
    sql: string,
    parameters: unknown[] = [],
  ): Promise<number> {
    const rows = await database.dataSource.query<{ count: string }[]>(
      sql,
      parameters,
    );

    return Number(rows[0]?.count);
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        MorphemizeModule,
        DiscoverAffixesModule,
      ],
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
      "truncate table surveys, morphemes, senses, pronunciations, words cascade",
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
    const splits = await splitRows();
    const second = await discover.discoverAffixes();

    expect(first.affixes).toBeGreaterThan(0);
    expect(second).toStrictEqual(first);
    await expect(affixRows()).resolves.toStrictEqual(affixes);
    await expect(splitRows()).resolves.toStrictEqual(splits);
  });

  it("records -ness with the words that split on it, each with its root", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(affixOf("ness", "suffix")).resolves.toMatchObject({
      word_count: 2,
    });
    await expect(stemsOf("ness", "suffix")).resolves.toStrictEqual([
      ["darkness", "dark"],
      ["kindness", "kind"],
    ]);
  });

  it("splits a word only where the rest is a word, so -etry has no split", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(affixOf("etry", "suffix")).resolves.toBeUndefined();
    await expect(affixOf("tion", "suffix")).resolves.toBeUndefined();
  });

  it("counts a lemma once however many entries spell it", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const un = await affixOf("un", "prefix");
    const stems = await stemsOf("un", "prefix");

    expect(un?.word_count).toBe(new Set(stems.map(([lemma]) => lemma)).size);
    expect(stems).toContainEqual(["unwrap", "wrap"]);
  });

  it("links a root to the word spelled as it", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(
      database.dataSource.query(
        `select 1 from morphemes where kind = 'root' and word_id is null`,
      ),
    ).resolves.toStrictEqual([]);
  });

  it("scans only single-token lowercase words of letters", async () => {
    expect.hasAssertions();

    await addWords(["Nation", "sea-station", "ice station", "tion9"]);
    await discover.discoverAffixes();

    await expect(
      database.dataSource.query(
        "select form from morphemes where form !~ '^[a-z]+$'",
      ),
    ).resolves.toStrictEqual([]);
  });

  it("marks an affix stated when Wiktionary has an entry for it, and not otherwise", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
    });
    await expect(affixOf("ness", "suffix")).resolves.toMatchObject({
      attested: false,
    });
  });

  it("marks an affix stated when a stated split names it", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "delete from words where part_of_speech in ('prefix', 'suffix')",
    );
    await morphemizeStated();
    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
    });
    await expect(affixOf("ness", "suffix")).resolves.toMatchObject({
      attested: false,
    });
  });

  it("keeps the id of an affix that already exists and takes over its count", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `insert into morphemes (language, form, kind, in_wiktionary, word_count)
       values ('en', 'ness', 'suffix', false, 99)`,
    );

    const before = await affixOf("ness", "suffix");

    await discover.discoverAffixes();

    await expect(affixOf("ness", "suffix")).resolves.toStrictEqual({
      attested: false,
      form: "ness",
      id: before?.id,
      kind: "suffix",
      language: "en",
      word_count: 2,
    });
  });

  it("drops the undeclared affixes and splits that no longer meet a raised minimum", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const un = await affixOf("un", "prefix");

    await discover.discoverAffixes({ minimumWords: 3 });

    await expect(affixOf("ness", "suffix")).resolves.toBeUndefined();
    await expect(stemsOf("ness", "suffix")).resolves.toStrictEqual([]);
    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      id: un?.id,
    });
    await expect(
      countOf(
        `select count(*) from morphemes
          where kind in ('prefix', 'suffix') and not in_wiktionary and word_count < 3`,
      ),
    ).resolves.toBe(0);
  });

  it("honours the minimum affix length", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes({ minimumAffixLength: 5 });

    await expect(
      countOf(
        `select count(*) from morphemes
          where kind in ('prefix', 'suffix') and not in_wiktionary and length(form) < 5`,
      ),
    ).resolves.toBe(0);
    await expect(affixOf("ness", "suffix")).resolves.toBeUndefined();
  });

  it("honours the minimum stem length", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes({ minimumStemLength: 5 });

    await expect(affixOf("ness", "suffix")).resolves.toBeUndefined();
    await expect(
      countOf(
        `select count(*) from word_morphemes wm join morphemes m on m.id = wm.morpheme_id
          where m.kind = 'root' and length(m.form) < 5 and not wm.in_wiktionary`,
      ),
    ).resolves.toBe(0);
  });

  it("scans one language and leaves another's affixes alone", async () => {
    expect.hasAssertions();

    await addWords(["dark", "darkness", "kind", "kindness"], "fr");
    await discover.discoverAffixes();

    const english = await affixOf("ness", "suffix");

    await expect(affixOf("ness", "suffix", "fr")).resolves.toBeUndefined();

    await discover.discoverAffixes({ language: "fr" });

    await expect(affixOf("ness", "suffix", "fr")).resolves.toMatchObject({
      word_count: 2,
    });
    await expect(affixOf("ness", "suffix")).resolves.toStrictEqual(english);
  });

  it("takes the place of an affix a morphemize run left, keeping its id", async () => {
    expect.hasAssertions();

    await morphemizeStated();

    const stated = await affixOf("un", "prefix");

    await discover.discoverAffixes();

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
      id: stated?.id,
    });
  });

  it("keeps an affix that carries a sense, with its id and a recomputed count, but not its splits", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const ness = await affixOf("ness", "suffix");

    await database.dataSource.query(
      "insert into morpheme_senses (morpheme_id, position, selected_parts_of_speech) values ($1, 0, '{}')",
      [ness?.id],
    );
    await discover.discoverAffixes({ minimumWords: 3 });

    await expect(affixOf("ness", "suffix")).resolves.toMatchObject({
      id: ness?.id,
      word_count: 0,
    });
    await expect(stemsOf("ness", "suffix")).resolves.toStrictEqual([]);
    await expect(
      countOf("select count(*) from morpheme_senses where morpheme_id = $1", [
        ness?.id,
      ]),
    ).resolves.toBe(1);
  });

  it("keeps an affix a coinage was composed from, so a survey's parts never lose it", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const ness = await affixOf("ness", "suffix");
    const surveyId = await seedSurvey(database.dataSource, "discover");

    await seedReading(database.dataSource, {
      form: "darkness",
      parts: [{ morphemeId: ness?.id ?? "" }],
      surveyId,
    });
    await discover.discoverAffixes({ minimumWords: 3 });

    await expect(affixOf("ness", "suffix")).resolves.toMatchObject({
      id: ness?.id,
    });
  });

  it("keeps a declared affix below the minimum, so the next morphemize run finds its id", async () => {
    expect.hasAssertions();

    const lines = await readLines("wiktionary/morphemization-lexicon.jsonl");

    await morphemizeStated();

    const stated = await affixOf("un", "prefix");

    await discover.discoverAffixes({ minimumWords: 100 });

    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      attested: true,
      id: stated?.id,
    });
    await expect(
      morphemize.morphemizeFile(
        await writeStreamFile(streamOf(lines), "jsonl"),
      ),
    ).resolves.toMatchObject({ decomposed: expect.any(Number) as number });
    await expect(affixOf("un", "prefix")).resolves.toMatchObject({
      id: stated?.id,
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

  it("reports the affixes with the most words, each with its kind, count and attestation", async () => {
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
      `select form, kind::text as kind, word_count::int as "wordCount",
              in_wiktionary as attested
         from morphemes where language = 'en' and kind in ('prefix', 'suffix')
        order by word_count desc, form, kind limit 10`,
    );

    expect(topAffixes.length).toBeGreaterThan(0);
    expect(topAffixes).toHaveLength(expected.length);
    expect(topAffixes).toStrictEqual(expected);
  });

  it("reports each chunk of splits and commits the affixes before them, so a rerun heals an interrupted run", async () => {
    expect.hasAssertions();

    await discover.discoverAffixes();

    const complete = await splitRows();
    const chunks: string[] = [];

    await database.dataSource.query(
      "delete from word_morphemes where not in_wiktionary",
    );

    let seen = 0;

    await expect(
      discover.discoverAffixes({}, () => {
        seen += 1;

        if (seen === 2) {
          throw new Error("interrupted");
        }
      }),
    ).rejects.toThrow("interrupted");

    const interrupted = await countOf("select count(*) from word_morphemes");

    expect(interrupted).toBeGreaterThan(0);
    expect(interrupted).toBeLessThan(complete.length);

    await discover.discoverAffixes({}, ({ kind, letter }) => {
      chunks.push(`${kind}:${letter}`);
    });

    expect(chunks).toContain("prefix:u");
    expect(chunks).toContain("suffix:s");
    await expect(splitRows()).resolves.toHaveLength(complete.length);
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
});
