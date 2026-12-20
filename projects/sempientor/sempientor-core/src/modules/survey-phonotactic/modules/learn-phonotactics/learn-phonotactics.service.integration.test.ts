import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { CheckpointerModule } from "@codebase/inference";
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
import { IngestionModule } from "../../../core/modules/ingestion/ingestion.module";
import { IngestionService } from "../../../core/modules/ingestion/ingestion.service";
import { PronunciationBackfillModule } from "../../../core/modules/pronunciation-backfill/pronunciation-backfill.module";
import { PronunciationBackfillService } from "../../../core/modules/pronunciation-backfill/pronunciation-backfill.service";

import { LearnPhonotacticsModule } from "./learn-phonotactics.module";
import { LearnPhonotacticsService } from "./learn-phonotactics.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine lexicon and CMU dictionary fixtures. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures",
);

/** The dictionary's words whose pronunciations the hand-checked subset keeps. */
const SUBSET = new Set(["cat", "pie", "pies", "pound"]);

/** Allowed difference between a probability and its exact value. */
const PRECISION = 12;

/** One learned row, as the tables hold it. */
type Row = Record<string, number | string>;

describe(LearnPhonotacticsService, () => {
  let database: DatabaseTestingModule;
  let dictionaryLines: string[];
  let learn: LearnPhonotacticsService;
  let lexiconLines: string[];
  let lexicon: IngestionService;
  let backfill: PronunciationBackfillService;

  /** The lines of a fixture file. */
  async function readLines(file: string): Promise<string[]> {
    const text = await readFile(path.join(FIXTURES, file), "utf8");

    return text.split("\n").filter(Boolean);
  }

  /** A stream of `lines`. */
  function streamOf(lines: string[]): Readable {
    return Readable.from(lines.map((line) => `${line}\n`));
  }

  /** Every segment row, in the learner's order. */
  async function segmentRows(): Promise<Row[]> {
    return database.dataSource.query(
      `select slot::text as slot, slot_index as "slotIndex", segment,
              occurrences::int as occurrences, probability
         from phonotactic_segments
        order by slot::text collate "C", slot_index, segment collate "C"`,
    );
  }

  /** Every biphone row, in the learner's order. */
  async function biphoneRows(): Promise<Row[]> {
    return database.dataSource.query(
      `select preceding, following, occurrences::int as occurrences, probability
         from phonotactic_biphones
        order by preceding collate "C", following collate "C"`,
    );
  }

  /** The row with the given key fields. */
  function pick(rows: Row[], key: Row): Row | undefined {
    return rows.find((row) =>
      Object.entries(key).every(([field, value]) => row[field] === value),
    );
  }

  /** Replaces the lexicon's pronunciations with the CMU entries of the hand-checked subset. */
  async function seedSubset(): Promise<void> {
    await database.dataSource.query("truncate table pronunciations");
    await backfill.backfillFile(
      await writeStreamFile(
        streamOf(
          dictionaryLines.filter((line) =>
            SUBSET.has(line.split(" ")[0] ?? ""),
          ),
        ),
        "dict",
      ),
    );
  }

  beforeAll(async () => {
    dictionaryLines = await readLines("pronunciation-dictionary.dict");
    lexiconLines = await readLines("wiktionary/english-lexicon.jsonl");
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
        LearnPhonotacticsModule,
        PronunciationBackfillModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    backfill = database.module.get(PronunciationBackfillService);
    learn = database.module.get(LearnPhonotacticsService);
    lexicon = database.module.get(IngestionService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      `truncate table pronunciations, senses, words, phonotactic_segments, phonotactic_biphones cascade`,
    );
    await lexicon.ingestFile(
      await writeStreamFile(streamOf(lexiconLines), "jsonl"),
    );
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("counts a hand-checked subset of CMU transcriptions exactly", async () => {
    expect.hasAssertions();

    // cat /ˈkæt/, pie /ˈpaɪ/, pies /ˈpaɪz/ and pound /ˈpaʊnd/: four syllables.
    await seedSubset();

    await expect(learn.learnPhonotactics()).resolves.toStrictEqual({
      biphones: 14,
      rowsChanged: 24,
      segments: 10,
      wordTranscriptionsLearned: 4,
      wordTranscriptionsSkipped: 0,
    });
    await expect(segmentRows()).resolves.toStrictEqual([
      {
        occurrences: 1,
        probability: 1 / 3,
        segment: "n",
        slot: "coda",
        slotIndex: 0,
      },
      {
        occurrences: 1,
        probability: 1 / 3,
        segment: "t",
        slot: "coda",
        slotIndex: 0,
      },
      {
        occurrences: 1,
        probability: 1 / 3,
        segment: "z",
        slot: "coda",
        slotIndex: 0,
      },
      {
        occurrences: 1,
        probability: 1,
        segment: "d",
        slot: "coda",
        slotIndex: 1,
      },
      {
        occurrences: 3,
        probability: 0.75,
        segment: "a",
        slot: "nucleus",
        slotIndex: 0,
      },
      {
        occurrences: 1,
        probability: 0.25,
        segment: "æ",
        slot: "nucleus",
        slotIndex: 0,
      },
      {
        occurrences: 2,
        probability: 2 / 3,
        segment: "ɪ",
        slot: "nucleus",
        slotIndex: 1,
      },
      {
        occurrences: 1,
        probability: 1 / 3,
        segment: "ʊ",
        slot: "nucleus",
        slotIndex: 1,
      },
      {
        occurrences: 1,
        probability: 0.25,
        segment: "k",
        slot: "onset",
        slotIndex: 0,
      },
      {
        occurrences: 3,
        probability: 0.75,
        segment: "p",
        slot: "onset",
        slotIndex: 0,
      },
    ]);
    await expect(biphoneRows()).resolves.toStrictEqual([
      { following: "k", occurrences: 1, preceding: "^", probability: 0.25 },
      { following: "p", occurrences: 3, preceding: "^", probability: 0.75 },
      { following: "ɪ", occurrences: 2, preceding: "a", probability: 2 / 3 },
      { following: "ʊ", occurrences: 1, preceding: "a", probability: 1 / 3 },
      { following: "$", occurrences: 1, preceding: "d", probability: 1 },
      { following: "æ", occurrences: 1, preceding: "k", probability: 1 },
      { following: "d", occurrences: 1, preceding: "n", probability: 1 },
      { following: "a", occurrences: 3, preceding: "p", probability: 1 },
      { following: "$", occurrences: 1, preceding: "t", probability: 1 },
      { following: "$", occurrences: 1, preceding: "z", probability: 1 },
      { following: "t", occurrences: 1, preceding: "æ", probability: 1 },
      { following: "$", occurrences: 1, preceding: "ɪ", probability: 0.5 },
      { following: "z", occurrences: 1, preceding: "ɪ", probability: 0.5 },
      { following: "n", occurrences: 1, preceding: "ʊ", probability: 1 },
    ]);
  });

  it("learns from the lexicon's own transcriptions and skips the unclean ones", async () => {
    expect.hasAssertions();

    // 26 transcriptions parse; 12 are optional, partial or with no break between nuclei.
    const summary = await learn.learnPhonotactics();

    expect(summary).toMatchObject({
      wordTranscriptionsLearned: 26,
      wordTranscriptionsSkipped: 12,
    });

    const segments = await segmentRows();

    expect(
      pick(segments, { segment: "p", slot: "onset", slotIndex: 0 }),
    ).toMatchObject({ occurrences: 6 });
    expect(
      pick(segments, { segment: "l̩", slot: "nucleus", slotIndex: 0 }),
    ).toMatchObject({ occurrences: 1 });
    expect(
      pick(segments, { segment: "ɡ", slot: "onset", slotIndex: 0 }),
    ).toMatchObject({ occurrences: 3 });
  });

  it("gives every position and every preceding segment probabilities that sum to one", async () => {
    expect.hasAssertions();

    await learn.learnPhonotactics();

    const positions = await database.dataSource.query<{ total: number }[]>(
      `select sum(probability) as total from phonotactic_segments
        group by slot, slot_index`,
    );
    const preceding = await database.dataSource.query<{ total: number }[]>(
      `select sum(probability) as total from phonotactic_biphones
        group by preceding`,
    );

    expect(positions.length).toBeGreaterThan(5);
    expect(preceding.length).toBeGreaterThan(10);

    for (const { total } of [...positions, ...preceding]) {
      expect(total).toBeCloseTo(1, PRECISION);
    }
  });

  it("reads the corpus the same whatever the page size and rejects a size below one", async () => {
    expect.hasAssertions();

    const whole = await learn.learnPhonotactics();
    const rows = await segmentRows();

    // Only the segments are truncated: the biphones stay, so a paged run changes exactly the segment rows.
    await database.dataSource.query("truncate table phonotactic_segments");

    const paged = await learn.learnPhonotactics({ pageSize: 3 });

    expect(paged).toStrictEqual({
      ...whole,
      rowsChanged: rows.length,
    });
    await expect(segmentRows()).resolves.toStrictEqual(rows);
    await expect(learn.learnPhonotactics({ pageSize: 0 })).rejects.toThrow(
      ZodError,
    );
  });

  it("relearns without touching a row, so the run is idempotent", async () => {
    expect.hasAssertions();

    const snapshot = async (table: string): Promise<unknown[]> =>
      database.dataSource.query(
        `select id, updated_at, occurrences, probability
           from ${table} order by id`,
      );

    await learn.learnPhonotactics();

    const segmentsBefore = await snapshot("phonotactic_segments");
    const biphonesBefore = await snapshot("phonotactic_biphones");
    const again = await learn.learnPhonotactics();

    expect(again.rowsChanged).toBe(0);
    await expect(snapshot("phonotactic_segments")).resolves.toStrictEqual(
      segmentsBefore,
    );
    await expect(snapshot("phonotactic_biphones")).resolves.toStrictEqual(
      biphonesBefore,
    );
  });

  it("replaces the statistics when the corpus changes, removing rows it no longer supports", async () => {
    expect.hasAssertions();

    await seedSubset();
    await learn.learnPhonotactics();
    await database.dataSource.query(
      `delete from pronunciations
        where word_id in (select id from words where lemma = 'pound')`,
    );

    const summary = await learn.learnPhonotactics();
    const segments = await segmentRows();

    expect(summary).toMatchObject({
      biphones: 10,
      segments: 7,
      wordTranscriptionsLearned: 3,
    });
    expect(
      pick(segments, { segment: "d", slot: "coda", slotIndex: 1 }),
    ).toBeUndefined();
    expect(
      pick(segments, { segment: "ʊ", slot: "nucleus", slotIndex: 1 }),
    ).toBeUndefined();
    expect(
      pick(segments, { segment: "a", slot: "nucleus", slotIndex: 0 }),
    ).toMatchObject({ occurrences: 2 });
    expect(
      pick(await biphoneRows(), { following: "n", preceding: "ʊ" }),
    ).toBeUndefined();
  });

  it("learns nothing, and removes everything, from a corpus with no pronunciations", async () => {
    expect.hasAssertions();

    await seedSubset();
    await learn.learnPhonotactics();
    await database.dataSource.query("truncate table pronunciations");

    await expect(learn.learnPhonotactics()).resolves.toStrictEqual({
      biphones: 0,
      rowsChanged: 24,
      segments: 0,
      wordTranscriptionsLearned: 0,
      wordTranscriptionsSkipped: 0,
    });
    await expect(segmentRows()).resolves.toStrictEqual([]);
    await expect(biphoneRows()).resolves.toStrictEqual([]);
  });
});
