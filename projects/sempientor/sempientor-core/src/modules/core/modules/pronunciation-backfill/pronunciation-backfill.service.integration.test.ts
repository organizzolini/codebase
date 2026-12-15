import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  IngestionCheckpoint,
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
  Word,
} from "@codebase/sempientor-db";

import { IngestionModule } from "../ingestion/ingestion.module";
import { IngestionService } from "../ingestion/ingestion.service";

import { PronunciationBackfillModule } from "./pronunciation-backfill.module";
import { PronunciationBackfillService } from "./pronunciation-backfill.service";

import type { LineChunks } from "../../../resumable-lines/resumable-lines.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The ingestion lexicon fixture and a CMU dictionary slice. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures",
);
const DICTIONARY = path.join(FIXTURES, "pronunciation-dictionary.dict");
const DICTIONARY_ENTRIES = 43;

/** The rows the backfill must write, in query order. */
const BACKFILLED = [
  ["august", "noun", 3, "/ˈɑ.ɡəst/"],
  ["august", "noun", 3, "/ˈɔ.ɡəst/"],
  ["pie", "noun", 3, "/ˈpaɪ/"],
  ["winter", "adj", 0, "/ˈwɪn.tɚ/"],
] as const;

describe(PronunciationBackfillService, () => {
  let backfill: PronunciationBackfillService;
  let database: DatabaseTestingModule;
  let dictionaryLines: string[];
  let lexiconLines: string[];
  let lexicon: IngestionService;

  /** The lines of a fixture file. */
  async function readLines(file: string): Promise<string[]> {
    const text = await readFile(file, "utf8");

    return text.split("\n").filter(Boolean);
  }

  /**
   * The fixture lexicon, with the transcriptions removed from `pie` (etymology
   * 3) and `august` (noun), so two more words need a backfill besides `winter`.
   */
  async function readLexiconLines(): Promise<string[]> {
    const lines = await readLines(path.join(FIXTURES, "english-lexicon.jsonl"));

    return lines.map((line) => {
      const entry = JSON.parse(line) as Record<string, unknown>;
      const stripped =
        (entry["word"] === "pie" && Number(entry["etymology_number"]) === 3) ||
        (entry["word"] === "august" && entry["pos"] === "noun");

      if (stripped) {
        delete entry["sounds"];
      }

      return stripped ? JSON.stringify(entry) : line;
    });
  }

  /** A stream of `lines`, optionally failing once `failAfter` lines were delivered. */
  function streamOf(
    lines: string[],
    failAfter = Number.POSITIVE_INFINITY,
  ): LineChunks {
    function* generate(): Generator<string> {
      for (const [index, line] of lines.entries()) {
        if (index >= failAfter) {
          throw new Error("The connection was lost.");
        }

        yield `${line}\n`;
      }
    }

    return Readable.from(generate());
  }

  /** Every pronunciation with its word's key, in a stable order, without generated columns. */
  async function pronunciations(source?: string): Promise<unknown[]> {
    return database.dataSource.query(
      `select w.lemma, w.part_of_speech, w.etymology_number, p.source, p.accent, p.ipa
         from pronunciations p join words w on w.id = p.word_id
        where $1::text is null or p.source::text = $1
        order by 1, 2, 3, 4, 5, 6`,
      [source ?? null],
    );
  }

  /** The row count of one table. */
  async function countOf(table: string): Promise<number> {
    const rows = await database.dataSource.query<{ count: string }[]>(
      `select count(*) as count from ${table}`,
    );

    return Number(rows[0]?.count);
  }

  /** The line count one checkpoint holds, undefined when it has none. */
  async function committedLines(source: string): Promise<number | undefined> {
    const checkpoint = await database
      .repository(IngestionCheckpoint)
      .findOneBy({ source });

    return checkpoint?.committedLines;
  }

  beforeAll(async () => {
    dictionaryLines = await readLines(DICTIONARY);
    lexiconLines = await readLexiconLines();
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule, PronunciationBackfillModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    backfill = database.module.get(PronunciationBackfillService);
    lexicon = database.module.get(IngestionService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table ingestion_checkpoints, pronunciations, senses, words cascade",
    );
    await lexicon.ingest({
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("backfills the words the lexicon gave no pronunciation and says what it did", async () => {
    expect.hasAssertions();

    const summary = await backfill.backfill({
      batchSize: 8,
      identity: "dictionary",
      stream: streamOf(dictionaryLines),
    });

    expect(summary).toStrictEqual({
      entriesRead: DICTIONARY_ENTRIES,
      linesRead: DICTIONARY_ENTRIES,
      malformed: 0,
      pronunciationsWritten: BACKFILLED.length,
      resumedFrom: 0,
      skippedLexicon: 28,
      unmatched: 26,
      wordsMatched: 32,
    });
    await expect(
      pronunciations("pronunciation-dictionary"),
    ).resolves.toStrictEqual(
      BACKFILLED.map(([lemma, partOfSpeech, etymologyNumber, ipa]) => ({
        accent: "",
        etymology_number: etymologyNumber,
        ipa,
        lemma,
        part_of_speech: partOfSpeech,
        source: "pronunciation-dictionary",
      })),
    );
    await expect(
      committedLines("pronunciation-dictionary:dictionary"),
    ).resolves.toBe(DICTIONARY_ENTRIES);
  });

  it("leaves words with a lexicon pronunciation and words it does not know untouched", async () => {
    expect.hasAssertions();

    const lexiconBefore = await pronunciations("lexicon");
    const words = await countOf("words");

    await backfill.backfill({
      identity: "dictionary",
      stream: streamOf(dictionaryLines),
    });

    await expect(pronunciations("lexicon")).resolves.toStrictEqual(
      lexiconBefore,
    );
    await expect(countOf("words")).resolves.toBe(words);
    await expect(
      database
        .repository(Word)
        .findBy([{ lemma: "zebra" }, { lemma: "abolish" }]),
    ).resolves.toStrictEqual([]);

    const cat = await database.dataSource.query<{ source: string }[]>(
      `select distinct p.source::text from pronunciations p join words w on w.id = p.word_id
        where w.lemma = 'cat'`,
    );

    expect(cat).toStrictEqual([{ source: "lexicon" }]);
  });

  it("gives a word with several rows one pronunciation per row that lacks one", async () => {
    expect.hasAssertions();

    await backfill.backfill({
      identity: "dictionary",
      stream: streamOf(dictionaryLines),
    });

    const pies = await database.dataSource.query<
      { etymology_number: number; sources: string[] }[]
    >(
      `select w.etymology_number, array_agg(distinct p.source::text) as sources
         from words w join pronunciations p on p.word_id = w.id
        where w.lemma = 'pie' group by w.etymology_number, w.part_of_speech
        order by 1`,
    );

    expect(pies).toStrictEqual([
      { etymology_number: 2, sources: ["lexicon"] },
      { etymology_number: 3, sources: ["pronunciation-dictionary"] },
      { etymology_number: 4, sources: ["lexicon"] },
      { etymology_number: 5, sources: ["lexicon"] },
      { etymology_number: 6, sources: ["lexicon"] },
      { etymology_number: 6, sources: ["lexicon"] },
    ]);
  });

  it("changes nothing when it runs again, under the same or a new name", async () => {
    expect.hasAssertions();

    await backfill.backfill({
      identity: "dictionary",
      stream: streamOf(dictionaryLines),
    });

    const after = await pronunciations();
    const finished = await backfill.backfill({
      identity: "dictionary",
      stream: streamOf(dictionaryLines),
    });
    const again = await backfill.backfill({
      identity: "dictionary again",
      stream: streamOf(dictionaryLines),
    });

    expect(finished).toMatchObject({
      entriesRead: 0,
      pronunciationsWritten: 0,
      resumedFrom: DICTIONARY_ENTRIES,
    });
    expect(again).toMatchObject({
      pronunciationsWritten: BACKFILLED.length,
      resumedFrom: 0,
    });
    await expect(pronunciations()).resolves.toStrictEqual(after);
  });

  it("resumes an interrupted run to the state a clean run leaves", async () => {
    expect.hasAssertions();

    await backfill.backfill({
      identity: "clean",
      stream: streamOf(dictionaryLines),
    });

    const clean = await pronunciations();

    await database.dataSource.query(
      "delete from pronunciations where source = 'pronunciation-dictionary'",
    );
    await database.dataSource.query(
      "delete from ingestion_checkpoints where source like 'pronunciation-dictionary:%'",
    );

    await expect(
      backfill.backfill({
        batchSize: 4,
        identity: "interrupted",
        stream: streamOf(dictionaryLines, 10),
      }),
    ).rejects.toThrow("The connection was lost.");
    await expect(
      committedLines("pronunciation-dictionary:interrupted"),
    ).resolves.toBe(8);

    const resumed = await backfill.backfill({
      batchSize: 4,
      identity: "interrupted",
      stream: streamOf(dictionaryLines),
    });

    expect(resumed).toMatchObject({
      linesRead: DICTIONARY_ENTRIES - 8,
      resumedFrom: 8,
    });
    await expect(pronunciations()).resolves.toStrictEqual(clean);
    await expect(
      committedLines("pronunciation-dictionary:interrupted"),
    ).resolves.toBe(DICTIONARY_ENTRIES);
  });

  it("skips comments and blank lines, counts malformed ones, and matches any case and layout", async () => {
    expect.hasAssertions();

    const summary = await backfill.backfill({
      identity: "noisy",
      stream: streamOf([
        ";;; A comment from the header of the file",
        "",
        "winter",
        "winter W IH1 N T ER",
        "WINTER  W IH1 N T ER0",
        "winter W IH1 N T ER0",
      ]),
    });

    expect(summary).toMatchObject({
      entriesRead: 2,
      linesRead: 6,
      malformed: 2,
      pronunciationsWritten: 1,
      wordsMatched: 2,
    });
    await expect(
      pronunciations("pronunciation-dictionary"),
    ).resolves.toHaveLength(1);
  });

  it("commits a batch of comments and blank lines without touching any word", async () => {
    expect.hasAssertions();

    const summary = await backfill.backfill({
      identity: "notes",
      stream: streamOf([";;; only a comment", ""]),
    });

    expect(summary).toMatchObject({ entriesRead: 0, linesRead: 2 });
    await expect(
      pronunciations("pronunciation-dictionary"),
    ).resolves.toStrictEqual([]);
    await expect(
      committedLines("pronunciation-dictionary:notes"),
    ).resolves.toBe(2);
  });

  it("keeps the backfilled rows when the lexicon is read again", async () => {
    expect.hasAssertions();

    await backfill.backfill({
      identity: "dictionary",
      stream: streamOf(dictionaryLines),
    });

    const backfilled = await pronunciations("pronunciation-dictionary");

    await lexicon.ingest({
      identity: "lexicon again",
      stream: streamOf(lexiconLines),
    });

    await expect(
      pronunciations("pronunciation-dictionary"),
    ).resolves.toStrictEqual(backfilled);
    expect(backfilled).toHaveLength(BACKFILLED.length);
  });

  it("reads a local file under a name of its own", async () => {
    expect.hasAssertions();

    const first = await backfill.backfillFile(DICTIONARY);
    const second = await backfill.backfillFile(DICTIONARY);

    expect(first).toMatchObject({
      entriesRead: DICTIONARY_ENTRIES,
      pronunciationsWritten: BACKFILLED.length,
    });
    expect(second).toMatchObject({
      entriesRead: 0,
      resumedFrom: DICTIONARY_ENTRIES,
    });
    await expect(
      database
        .repository(IngestionCheckpoint)
        .find()
        .then((rows) => rows.map(({ source }) => source).toSorted()),
    ).resolves.toStrictEqual([
      expect.stringMatching(/^lexicon$/),
      expect.stringMatching(
        /^pronunciation-dictionary:pronunciation-dictionary\.dict:\d+$/,
      ),
    ]);
  });
});
