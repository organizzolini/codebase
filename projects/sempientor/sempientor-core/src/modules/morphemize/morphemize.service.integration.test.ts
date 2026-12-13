import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  healFile,
  removeLineFiles,
  writeLinesFile,
} from "../../../testing/line-files";
import { IngestionModule } from "../ingestion/ingestion.module";
import { IngestionService } from "../ingestion/ingestion.service";

import { MorphemizeModule } from "./morphemize.module";
import { MorphemizeService } from "./morphemize.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The ingestion fixture and the genuine entries added for morphemization. */
const FIXTURES = path.join(import.meta.dirname, "../../../testing/fixtures");
const LEXICON_ENTRIES = 41;

/** What `morphemize` makes of the fixture: seven decomposed words, the rest unmorphemized. */
const FIXTURE_DECOMPOSED = 7;
const FIXTURE_PARTS = 14;

/** The reading of a word as `[position, form, kind]` triples. */
type Reading = [number, string, string][];

/** A split's morpheme, as `splitsOf` selects it. */
interface SplitRow {
  readonly form: string;
  readonly inWiktionary: boolean;
  readonly kind: string;
  readonly position: number;
  readonly split: number;
  readonly wordLemma: null | string;
}

describe(MorphemizeService, () => {
  let database: DatabaseTestingModule;
  let lexicon: IngestionService;
  let lexiconLines: string[];
  let morphemize: MorphemizeService;

  /** The lines of a fixture file. */
  async function readLines(file: string): Promise<string[]> {
    const text = await readFile(path.join(FIXTURES, file), "utf8");

    return text.split("\n").filter(Boolean);
  }

  /** The fixture line of an entry, its templates replaced by `templates`. */
  function withTemplates(
    word: string,
    partOfSpeech: string,
    templates: unknown[],
  ): string {
    const line = lexiconLines.find((candidate) => {
      const entry = JSON.parse(candidate) as Record<string, unknown>;

      return entry["word"] === word && entry["pos"] === partOfSpeech;
    });
    const entry = JSON.parse(line ?? "{}") as Record<string, unknown>;

    return JSON.stringify({ ...entry, etymology_templates: templates });
  }

  /** An `affix` template of `parts`. */
  function affix(...parts: string[]): unknown {
    return {
      args: {
        "1": "en",
        ...Object.fromEntries(
          parts.map((part, index) => [String(index + 2), part]),
        ),
      },
      name: "affix",
    };
  }

  /** The readings of a word, by alternative, as ordered triples. */
  async function readingsOf(
    lemma: string,
    partOfSpeech: string,
    etymologyNumber = 0,
  ): Promise<{ parts: Reading; status: string }[]> {
    const rows = await database.dataSource.query<
      {
        alternative: number;
        form: null | string;
        kind: null | string;
        position: null | number;
        status: string;
      }[]
    >(
      `select m.alternative, m.status, p.position,
              coalesce(e.form, f.form) as form, coalesce(e.kind::text, f.kind::text) as kind
         from morphemizations m
         join words w on w.id = m.word_id
         left join morphemization_parts p on p.morphemization_id = m.id
         left join morphemes e on e.id = p.root_id
         left join affixes f on f.id = p.affix_id
        where w.lemma = $1 and w.part_of_speech = $2 and w.etymology_number = $3
        order by m.alternative, p.position`,
      [lemma, partOfSpeech, etymologyNumber],
    );
    const byAlternative = new Map<number, { parts: Reading; status: string }>();

    for (const { alternative, form, kind, position, status } of rows) {
      const reading = byAlternative.get(alternative) ?? { parts: [], status };

      if (position !== null) {
        reading.parts.push([position, form ?? "", kind ?? ""]);
      }

      byAlternative.set(alternative, reading);
    }

    return [...byAlternative.values()];
  }

  /** Every morphemization with its parts, and the affixes and morphemes, without generated columns. */
  async function snapshot(): Promise<unknown[]> {
    const query = async (sql: string): Promise<unknown[]> =>
      database.dataSource.query(sql);

    return Promise.all([
      query(
        `select w.lemma, w.part_of_speech, w.etymology_number, m.alternative, m.status,
                p.position, coalesce(e.form, f.form) as form,
                coalesce(e.kind::text, f.kind::text) as kind
           from morphemizations m
           join words w on w.id = m.word_id
           left join morphemization_parts p on p.morphemization_id = m.id
           left join morphemes e on e.id = p.root_id
           left join affixes f on f.id = p.affix_id
          order by 1, 2, 3, 4, 6`,
      ),
      query(
        "select language, form, kind, attested from affixes order by 1, 2, 3",
      ),
      query("select language, form, kind from morphemes order by 1, 2, 3"),
    ]);
  }

  /** A bare entry line for a word the fixture does not hold, with its `templates`. */
  function entryLine(
    word: string,
    partOfSpeech: string,
    templates: unknown[],
    etymologyNumber = 0,
  ): string {
    return JSON.stringify({
      etymology_number: etymologyNumber,
      etymology_templates: templates,
      lang_code: "en",
      pos: partOfSpeech,
      senses: [],
      word,
    });
  }

  /** The splits of a word, one row per morpheme in word order. */
  async function splitsOf(
    lemma: string,
    partOfSpeech: string,
  ): Promise<SplitRow[]> {
    return database.dataSource.query<SplitRow[]>(
      `select wm.split, wm.position, m.form, m.kind::text as kind,
              wm.in_wiktionary as "inWiktionary", hw.lemma as "wordLemma"
         from word_morphemes wm
         join words w on w.id = wm.word_id
         join morpheme_forms m on m.id = wm.morpheme_id
         left join words hw on hw.id = m.word_id
        where w.lemma = $1 and w.part_of_speech = $2
        order by wm.split, wm.position`,
      [lemma, partOfSpeech],
    );
  }

  /** The row count of one table. */
  async function countOf(table: string): Promise<number> {
    const rows = await database.dataSource.query<{ count: string }[]>(
      `select count(*) as count from ${table}`,
    );

    return Number(rows[0]?.count);
  }

  beforeAll(async () => {
    lexiconLines = [
      ...(await readLines("english-lexicon.jsonl")),
      ...(await readLines("morphemization-lexicon.jsonl")),
    ];
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule, MorphemizeModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    lexicon = database.module.get(IngestionService);
    morphemize = database.module.get(MorphemizeService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table affixes, morphemes, senses, pronunciations, words cascade",
    );
    await lexicon.ingestFile(await writeLinesFile(lexiconLines));
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("morphemizes the fixture words into their ordered morphemes and says what it did", async () => {
    expect.hasAssertions();

    const summary = await morphemize.morphemizeFile(
      await writeLinesFile(lexiconLines),
      { batchSize: 7 },
    );

    expect(summary).toStrictEqual({
      decomposed: FIXTURE_DECOMPOSED,
      entriesRead: LEXICON_ENTRIES,
      linesRead: LEXICON_ENTRIES,
      malformed: 0,
      morphemizationsWritten: LEXICON_ENTRIES,
      otherLanguage: 0,
      partsWritten: FIXTURE_PARTS,
      resumedFrom: 0,
      unmatched: 0,
      unmorphemized: LEXICON_ENTRIES - FIXTURE_DECOMPOSED,
    });
    await expect(readingsOf("undoable", "adj", 1)).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "doable", "root"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("undoable", "adj", 2)).resolves.toStrictEqual([
      {
        parts: [
          [0, "undo", "root"],
          [1, "able", "suffix"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("unhappy", "noun")).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "happy", "root"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("abolitionist", "adj")).resolves.toStrictEqual([
      {
        parts: [
          [0, "abolition", "root"],
          [1, "ist", "suffix"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("anglophone", "noun")).resolves.toStrictEqual([
      {
        parts: [
          [0, "anglo", "prefix"],
          [1, "phone", "suffix"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("blackboard", "noun")).resolves.toStrictEqual([
      {
        parts: [
          [0, "black", "root"],
          [1, "board", "root"],
        ],
        status: "decomposed",
      },
    ]);
  });

  it("records each prefix and suffix as an attested affix and writes no affix morpheme", async () => {
    expect.hasAssertions();

    await morphemize.morphemizeFile(await writeLinesFile(lexiconLines));

    const rows = await database.dataSource.query<
      { attested: boolean; form: string; kind: string; wordCount: number }[]
    >(
      `select form, kind::text as kind, attested, word_count::int as "wordCount"
         from affixes order by kind, form`,
    );

    expect(rows).toStrictEqual(
      [
        ["able", "suffix"],
        ["anglo", "prefix"],
        ["ism", "suffix"],
        ["ist", "suffix"],
        ["phone", "suffix"],
        ["un", "prefix"],
      ]
        .toSorted(([formA, kindA], [formB, kindB]) =>
          `${kindA}${formA}`.localeCompare(`${kindB}${formB}`),
        )
        .map(([form, kind]) => ({
          attested: true,
          form,
          kind,
          wordCount: 0,
        })),
    );
    await expect(
      database.dataSource.query(
        "select 1 from morphemes where kind in ('prefix', 'suffix')",
      ),
    ).resolves.toStrictEqual([]);
  });

  it("attests an existing affix a template declares and leaves its word count", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "insert into affixes (form, kind, attested, word_count) values ('un', 'prefix', false, 5)",
    );
    await morphemize.morphemizeFile(
      await writeLinesFile([
        withTemplates("unhappy", "noun", [affix("un-", "happy")]),
      ]),
    );

    await expect(
      database.dataSource.query(
        `select attested, word_count::int as "wordCount" from affixes`,
      ),
    ).resolves.toStrictEqual([{ attested: true, wordCount: 5 }]);
    await expect(readingsOf("unhappy", "noun")).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "happy", "root"],
        ],
        status: "decomposed",
      },
    ]);
  });

  it("keeps a compound analyzed inside a word's own decomposition out of its readings", async () => {
    expect.hasAssertions();

    await morphemize.morphemizeFile(await writeLinesFile(lexiconLines));

    // The entry also analyses sesquipedalian into sesqui- and pedalian.
    await expect(
      readingsOf("sesquipedalianism", "noun"),
    ).resolves.toStrictEqual([
      {
        parts: [
          [0, "sesquipedalian", "root"],
          [1, "ism", "suffix"],
        ],
        status: "decomposed",
      },
    ]);
  });

  it("records words the source does not decompose as unmorphemized, with no parts", async () => {
    expect.hasAssertions();

    await morphemize.morphemizeFile(await writeLinesFile(lexiconLines));

    await expect(readingsOf("cat", "verb", 2)).resolves.toStrictEqual([
      { parts: [], status: "unmorphemized" },
    ]);
    await expect(readingsOf("swop", "noun", 2)).resolves.toStrictEqual([
      { parts: [], status: "unmorphemized" },
    ]);
    await expect(countOf("morphemizations")).resolves.toBe(LEXICON_ENTRIES - 1);
    await expect(
      database.dataSource.query(
        `select 1 from morphemizations m join morphemization_parts p on p.morphemization_id = m.id
          where m.status = 'unmorphemized'`,
      ),
    ).resolves.toStrictEqual([]);
  });

  it("leaves the graph unchanged when run again", async () => {
    expect.hasAssertions();

    const file = await writeLinesFile(lexiconLines);

    await morphemize.morphemizeFile(file);

    const before = await Promise.all([
      countOf("morphemes"),
      countOf("morphemizations"),
      countOf("morphemization_parts"),
      countOf("morpheme_forms"),
      countOf("word_morphemes"),
    ]);
    const again = await morphemize.morphemizeFile(file);
    const after = await Promise.all([
      countOf("morphemes"),
      countOf("morphemizations"),
      countOf("morphemization_parts"),
      countOf("morpheme_forms"),
      countOf("word_morphemes"),
    ]);

    expect(after).toStrictEqual(before);
    expect(again).toMatchObject({
      partsWritten: FIXTURE_PARTS,
      resumedFrom: 0,
    });
  });

  it("replaces a changed decomposition and removes the parts a shorter one leaves", async () => {
    expect.hasAssertions();

    const long = withTemplates("undoable", "adj", [
      affix("un-", "do", "-able"),
    ]);
    const short = withTemplates("undoable", "adj", [affix("un-", "doable")]);

    await morphemize.morphemizeFile(await writeLinesFile([long]));

    await expect(readingsOf("undoable", "adj", 1)).resolves.toMatchObject([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "do", "root"],
          [2, "able", "suffix"],
        ],
      },
    ]);

    await morphemize.morphemizeFile(await writeLinesFile([short]));

    await expect(readingsOf("undoable", "adj", 1)).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "doable", "root"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(countOf("morphemization_parts")).resolves.toBe(2);
    await expect(splitsOf("undoable", "adj")).resolves.toStrictEqual([
      expect.objectContaining({ form: "un", position: 0, split: 1 }),
      expect.objectContaining({ form: "doable", position: 1, split: 1 }),
    ]);
    await expect(countOf("word_morphemes")).resolves.toBe(2);
  });

  it("drops the alternative readings a reread no longer states", async () => {
    expect.hasAssertions();

    const two = withTemplates("undoable", "adj", [
      affix("un-", "doable"),
      affix("undo", "-able"),
    ]);
    const one = withTemplates("undoable", "adj", [affix("un-", "doable")]);

    await morphemize.morphemizeFile(await writeLinesFile([two]));

    await expect(readingsOf("undoable", "adj", 1)).resolves.toHaveLength(2);

    await morphemize.morphemizeFile(await writeLinesFile([one]));

    await expect(readingsOf("undoable", "adj", 1)).resolves.toHaveLength(1);
    await expect(countOf("morphemization_parts")).resolves.toBe(2);
    await expect(splitsOf("undoable", "adj")).resolves.toStrictEqual([
      expect.objectContaining({ form: "un", position: 0, split: 1 }),
      expect.objectContaining({ form: "doable", position: 1, split: 1 }),
    ]);
    await expect(countOf("word_morphemes")).resolves.toBe(2);
  });

  it("reclassifies a morpheme without leaving the old kind's row behind", async () => {
    expect.hasAssertions();

    const marked = withTemplates("undoable", "adj", [
      affix("un-", "do", "-able"),
    ]);
    const plain = withTemplates("undoable", "adj", [affix("un", "do", "able")]);

    await morphemize.morphemizeFile(await writeLinesFile([marked]));
    await morphemize.morphemizeFile(await writeLinesFile([plain]));

    await expect(readingsOf("undoable", "adj", 1)).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "root"],
          [1, "do", "root"],
          [2, "able", "root"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(countOf("morphemes")).resolves.toBe(3);
    await expect(countOf("morphemization_parts")).resolves.toBe(3);
  });

  it("keeps what another word still uses when one word drops its decomposition", async () => {
    expect.hasAssertions();

    const undoable = withTemplates("undoable", "adj", [affix("un-", "doable")]);
    const unhappy = withTemplates("unhappy", "noun", [affix("un-", "happy")]);
    const bare = withTemplates("undoable", "adj", []);

    await morphemize.morphemizeFile(await writeLinesFile([undoable, unhappy]));
    await morphemize.morphemizeFile(await writeLinesFile([bare]));

    await expect(countOf("morphemes")).resolves.toBe(1);
    await expect(countOf("affixes")).resolves.toBe(1);
    await expect(readingsOf("unhappy", "noun")).resolves.toHaveLength(1);
    await expect(countOf("morphemization_parts")).resolves.toBe(2);
  });

  it("turns a decomposed word unmorphemized and strips its parts when the source drops the decomposition", async () => {
    expect.hasAssertions();

    const decomposed = withTemplates("undoable", "adj", [
      affix("un-", "doable"),
    ]);
    const bare = withTemplates("undoable", "adj", []);

    await morphemize.morphemizeFile(await writeLinesFile([decomposed]));
    await morphemize.morphemizeFile(await writeLinesFile([bare]));

    await expect(readingsOf("undoable", "adj", 1)).resolves.toStrictEqual([
      { parts: [], status: "unmorphemized" },
    ]);
    await expect(countOf("morphemization_parts")).resolves.toBe(0);
    await expect(countOf("word_morphemes")).resolves.toBe(0);
  });

  it("records a reading as a split of the word's morphemes, linking a root to the word it spells", async () => {
    expect.hasAssertions();

    await lexicon.ingestFile(
      await writeLinesFile([
        entryLine("happy", "adj", []),
        entryLine("unhappiness", "noun", []),
      ]),
    );

    await morphemize.morphemizeFile(
      await writeLinesFile([
        entryLine("unhappiness", "noun", [affix("un-", "happy", "-ness")]),
      ]),
    );

    await expect(splitsOf("unhappiness", "noun")).resolves.toStrictEqual([
      {
        form: "un",
        inWiktionary: true,
        kind: "prefix",
        position: 0,
        split: 1,
        wordLemma: null,
      },
      {
        form: "happy",
        inWiktionary: true,
        kind: "root",
        position: 1,
        split: 1,
        wordLemma: "happy",
      },
      {
        form: "ness",
        inWiktionary: true,
        kind: "suffix",
        position: 2,
        split: 1,
        wordLemma: null,
      },
    ]);
  });

  it("records each reading of a word as its own split, numbered from one", async () => {
    expect.hasAssertions();

    await lexicon.ingestFile(
      await writeLinesFile([entryLine("unlockable", "adj", [])]),
    );

    await morphemize.morphemizeFile(
      await writeLinesFile([
        entryLine("unlockable", "adj", [
          affix("un-", "lock", "-able"),
          affix("unlock", "-able"),
        ]),
      ]),
    );

    const splits = (await splitsOf("unlockable", "adj")) as {
      form: string;
      position: number;
      split: number;
    }[];

    expect(
      splits.map(({ form, position, split }) => [split, position, form]),
    ).toStrictEqual([
      [1, 0, "un"],
      [1, 1, "lock"],
      [1, 2, "able"],
      [2, 0, "unlock"],
      [2, 1, "able"],
    ]);
  });

  it("links a root to the lemma the old stem rule picks: part of speech first, then etymology", async () => {
    expect.hasAssertions();

    // As a verb bank is etymology 1, as a noun etymology 2: by part of speech the noun wins, by etymology the verb.
    await lexicon.ingestFile(
      await writeLinesFile([
        entryLine("bank", "verb", [], 1),
        entryLine("bank", "noun", [], 2),
        entryLine("riverbank", "noun", []),
      ]),
    );

    await morphemize.morphemizeFile(
      await writeLinesFile([
        entryLine("riverbank", "noun", [affix("river", "bank")]),
      ]),
    );

    await expect(
      database.dataSource.query<
        { etymologyNumber: number; partOfSpeech: string }[]
      >(
        `select w.part_of_speech as "partOfSpeech",
                w.etymology_number::int as "etymologyNumber"
           from morpheme_forms m
           join words w on w.id = m.word_id
          where m.form = 'bank' and m.kind = 'root'`,
      ),
    ).resolves.toStrictEqual([{ etymologyNumber: 2, partOfSpeech: "noun" }]);
  });

  it("morphemizes a local snapshot by its file name", async () => {
    expect.hasAssertions();

    const summary = await morphemize.morphemizeFile(
      path.join(FIXTURES, "morphemization-lexicon.jsonl"),
    );

    expect(summary).toMatchObject({
      decomposed: 5,
      entriesRead: 5,
      partsWritten: 10,
      unmorphemized: 0,
    });
  });

  it("skips entries no ingested word matches", async () => {
    expect.hasAssertions();

    const summary = await morphemize.morphemizeFile(
      await writeLinesFile([
        JSON.stringify({
          etymology_templates: [affix("un-", "known")],
          lang_code: "en",
          pos: "adj",
          word: "unknown",
        }),
        "not json",
        JSON.stringify({ lang_code: "fr", pos: "noun", word: "chat" }),
        "",
      ]),
    );

    expect(summary).toMatchObject({
      entriesRead: 1,
      malformed: 1,
      otherLanguage: 1,
      unmatched: 1,
    });
    await expect(countOf("morphemizations")).resolves.toBe(0);
  });

  it("resumes at the committed byte offset and ends as a clean run does", async () => {
    expect.hasAssertions();

    const withWord = (word: string): string[] =>
      lexiconLines.map((line, index) =>
        index === 20 ? JSON.stringify({ ...JSON.parse(line), word }) : line,
      );

    await morphemize.morphemizeFile(await writeLinesFile(withWord("x0y")), {
      batchSize: 8,
    });

    const clean = await snapshot();

    await database.dataSource.query(
      "truncate table affixes, morphemes, morphemizations cascade",
    );

    const file = await writeLinesFile(withWord("x\u0000y"));

    await expect(
      morphemize.morphemizeFile(file, { batchSize: 8 }),
    ).rejects.toThrow(/0x00/u);

    await healFile(file);

    const resumed = await morphemize.morphemizeFile(file, { batchSize: 8 });

    expect(resumed).toMatchObject({
      linesRead: LEXICON_ENTRIES - 16,
      resumedFrom: 16,
    });
    await expect(snapshot()).resolves.toStrictEqual(clean);
    await expect(countOf("ingestion_checkpoints")).resolves.toBe(0);
  });

  it("a changed file size starts a new thread", async () => {
    expect.hasAssertions();

    const file = await writeLinesFile(
      lexiconLines.map((line, index) =>
        index === 20
          ? JSON.stringify({ ...JSON.parse(line), word: "x\u0000y" })
          : line,
      ),
    );

    await expect(
      morphemize.morphemizeFile(file, { batchSize: 8 }),
    ).rejects.toThrow(/0x00/u);

    await healFile(file);
    await appendFile(file, `${lexiconLines[0] ?? ""}\n`);

    const grown = await morphemize.morphemizeFile(file, { batchSize: 8 });

    expect(grown).toMatchObject({
      linesRead: LEXICON_ENTRIES + 1,
      resumedFrom: 0,
    });
  });
});
