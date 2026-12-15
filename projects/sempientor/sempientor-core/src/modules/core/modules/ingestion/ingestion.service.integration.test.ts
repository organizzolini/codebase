import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  IngestionCheckpoint,
  Pronunciation,
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
  Sense,
  Word,
} from "@codebase/sempientor-db";

import { IngestionModule } from "./ingestion.module";
import { IngestionService } from "./ingestion.service";

import type { LineChunks } from "../../../resumable-lines/resumable-lines.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

// 36 entries in the extract's order, 35 distinct words because two `tables`
// nouns share a natural key.
/** A genuine slice of the kaikki.org English extract. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/english-lexicon.jsonl",
);
const FIXTURE_ENTRIES = 36;
const FIXTURE_WORDS = 35;
const FIXTURE_SENSES = 48;
const FIXTURE_PRONUNCIATIONS = 104;

/** The rows a run wrote, without ids, so two runs compare. */
interface Snapshot {
  readonly pronunciations: unknown[];
  readonly senses: unknown[];
  readonly words: unknown[];
}

describe(IngestionService, () => {
  let database: DatabaseTestingModule;
  let fixtureLines: string[];
  let service: IngestionService;

  /** The fixture's lines, each as the stream would deliver them. */
  async function readFixtureLines(): Promise<string[]> {
    const text = await readFile(FIXTURE, "utf8");

    return text.split("\n").filter(Boolean);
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

  /** The fixture line for one entry, changed by `change`. */
  function changedEntry(
    word: string,
    partOfSpeech: string,
    change: (entry: Record<string, unknown>) => void,
  ): string {
    const line = fixtureLines.find((candidate) => {
      const entry = JSON.parse(candidate) as { pos: string; word: string };

      return entry.word === word && entry.pos === partOfSpeech;
    });
    const entry = JSON.parse(line ?? "{}") as Record<string, unknown>;

    change(entry);

    return JSON.stringify(entry);
  }

  /** Everything written, in a stable order and without generated columns. */
  async function snapshot(): Promise<Snapshot> {
    const query = async (sql: string): Promise<unknown[]> =>
      database.dataSource.query(sql);

    return {
      pronunciations: await query(
        `select w.lemma, w.part_of_speech, w.etymology_number, p.source, p.accent, p.ipa
           from pronunciations p join words w on w.id = p.word_id
          order by 1, 2, 3, 4, 5, 6`,
      ),
      senses: await query(
        `select w.lemma, w.part_of_speech, w.etymology_number, s.position, s.gloss, s.examples
           from senses s join words w on w.id = s.word_id
          order by 1, 2, 3, 4`,
      ),
      words: await query(
        `select language, lemma, part_of_speech, etymology_number, etymology, hyphenation
           from words order by 2, 3, 4`,
      ),
    };
  }

  /** The word's row, with its senses in order and its pronunciations. */
  async function findWord(
    lemma: string,
    partOfSpeech: string,
    etymologyNumber = 0,
  ): Promise<Word> {
    const word = await database.repository(Word).findOneOrFail({
      order: { senses: { position: "ASC" } },
      relations: { pronunciations: true, senses: true },
      where: { etymologyNumber, lemma, partOfSpeech },
    });

    return word;
  }

  /** The committed line count of one stream, undefined when it has no checkpoint. */
  async function committedLines(identity: string): Promise<number | undefined> {
    const checkpoint = await database
      .repository(IngestionCheckpoint)
      .findOneBy({ source: identity });

    return checkpoint?.committedLines;
  }

  beforeAll(async () => {
    fixtureLines = await readFixtureLines();
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(IngestionService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table ingestion_checkpoints, pronunciations, senses, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("writes every entry of the fixture lexicon and summarizes the run", async () => {
    expect.hasAssertions();

    const summary = await service.ingest({
      batchSize: 8,
      identity: "fixture",
      stream: streamOf(fixtureLines),
    });

    expect(summary).toStrictEqual({
      entriesRead: FIXTURE_ENTRIES,
      linesRead: FIXTURE_ENTRIES,
      malformed: 0,
      otherLanguage: 0,
      pronunciationsWritten: 105,
      resumedFrom: 0,
      sensesWritten: 49,
      wordsWritten: FIXTURE_ENTRIES,
    });
    await expect(database.repository(Word).count()).resolves.toBe(
      FIXTURE_WORDS,
    );
    await expect(database.repository(Sense).count()).resolves.toBe(
      FIXTURE_SENSES,
    );
    await expect(database.repository(Pronunciation).count()).resolves.toBe(
      FIXTURE_PRONUNCIATIONS,
    );
    await expect(committedLines("fixture")).resolves.toBe(FIXTURE_ENTRIES);
  });

  it("carries a word's definitions, etymology, pronunciation and hyphenation", async () => {
    expect.hasAssertions();

    await service.ingest({
      identity: "fixture",
      stream: streamOf(fixtureLines),
    });

    const encyclopaedia = await findWord("encyclopaedia", "noun");
    const cat = await findWord("cat", "verb", 2);

    expect(encyclopaedia).toMatchObject({
      etymologyNumber: 0,
      hyphenation: ["en", "cy", "clo", "pae", "dia"],
      language: "en",
    });
    expect(encyclopaedia.etymology).toContain("encyclopedia");
    expect(
      cat.senses.map(({ gloss, position }) => [position, gloss]),
    ).toStrictEqual([
      [0, "To apply the `cat` command to (one or more files)."],
      [
        1,
        "To dump large amounts of data on (an unprepared target), usually with no intention of browsing it carefully.",
      ],
    ]);
    expect(cat.pronunciations).toHaveLength(8);
    expect(cat.pronunciations).toContainEqual(
      expect.objectContaining({
        accent: "General-American, US",
        ipa: "/ˈkæt/",
        source: "lexicon",
      }),
    );
  });

  it("keeps a homograph's numbered etymologies as separate words", async () => {
    expect.hasAssertions();

    await service.ingest({
      identity: "fixture",
      stream: streamOf(fixtureLines),
    });

    const raptors = await database
      .repository(Word)
      .find({ order: { etymologyNumber: "ASC" }, where: { lemma: "raptor" } });
    const pies = await database
      .repository(Word)
      .find({ order: { etymologyNumber: "ASC" }, where: { lemma: "pie" } });

    expect(raptors.map(({ etymologyNumber }) => etymologyNumber)).toStrictEqual(
      [1, 2],
    );
    expect(
      pies.map(({ etymologyNumber, partOfSpeech }) => [
        etymologyNumber,
        partOfSpeech,
      ]),
    ).toStrictEqual([
      [2, "noun"],
      [3, "noun"],
      [4, "noun"],
      [5, "noun"],
      [6, "noun"],
      [6, "verb"],
    ]);
  });

  it("stores entries without a pronunciation, an etymology or a sense as what they lack", async () => {
    expect.hasAssertions();

    await service.ingest({
      identity: "fixture",
      stream: streamOf(fixtureLines),
    });

    const unpronounced = await findWord(
      "hippopotomonstrosesquippedaliophobia",
      "noun",
    );
    const pies = await findWord("pies", "noun");
    const winter = await findWord("winter", "adj");

    expect(unpronounced.pronunciations).toHaveLength(0);
    expect(unpronounced.etymology).toBeNull();
    expect(unpronounced.hyphenation).toBeNull();
    expect(pies.pronunciations).toMatchObject([{ accent: "", ipa: "/paɪz/" }]);
    expect(winter.senses).toHaveLength(0);
  });

  it("joins nested glosses, and lets the later of two entries with one key win", async () => {
    expect.hasAssertions();

    await service.ingest({
      identity: "fixture",
      stream: streamOf(fixtureLines),
    });

    const abolitionist = await findWord("abolitionist", "adj");
    const tables = await findWord("tables", "noun");

    expect(abolitionist.senses[1]?.gloss).toBe(
      "In favor of the abolition of any particular institution or practice.: In favor of the abolition of slavery.",
    );
    expect(tables.senses).toHaveLength(3);
  });

  it("does nothing when the same stream is ingested again", async () => {
    expect.hasAssertions();

    await service.ingest({
      batchSize: 8,
      identity: "fixture",
      stream: streamOf(fixtureLines),
    });

    const before = await snapshot();
    const rewritten = await service.ingest({
      batchSize: 8,
      identity: "fixture",
      stream: streamOf(fixtureLines),
    });

    expect(rewritten).toStrictEqual({
      entriesRead: 0,
      linesRead: 0,
      malformed: 0,
      otherLanguage: 0,
      pronunciationsWritten: 0,
      resumedFrom: FIXTURE_ENTRIES,
      sensesWritten: 0,
      wordsWritten: 0,
    });
    await expect(snapshot()).resolves.toStrictEqual(before);
  });

  it("resumes after the last committed batch of an interrupted run and ends as a clean run does", async () => {
    expect.hasAssertions();

    await service.ingest({
      batchSize: 5,
      identity: "clean",
      stream: streamOf(fixtureLines),
    });

    const clean = await snapshot();

    await database.dataSource.query(
      "truncate table ingestion_checkpoints, pronunciations, senses, words cascade",
    );

    await expect(
      service.ingest({
        batchSize: 5,
        identity: "interrupted",
        stream: streamOf(fixtureLines, 12),
      }),
    ).rejects.toThrow("The connection was lost.");

    await expect(committedLines("interrupted")).resolves.toBe(10);
    await expect(database.repository(Word).count()).resolves.toBeLessThan(
      FIXTURE_WORDS,
    );

    const resumed = await service.ingest({
      batchSize: 5,
      identity: "interrupted",
      stream: streamOf(fixtureLines),
    });

    expect(resumed).toMatchObject({
      entriesRead: FIXTURE_ENTRIES - 10,
      linesRead: FIXTURE_ENTRIES - 10,
      resumedFrom: 10,
    });
    await expect(committedLines("interrupted")).resolves.toBe(FIXTURE_ENTRIES);
    await expect(snapshot()).resolves.toStrictEqual(clean);
  });

  it("counts lines that are not entries and carries on", async () => {
    expect.hasAssertions();

    const french = changedEntry("cat", "verb", (entry) => {
      entry["lang_code"] = "fr";
    });
    const lines = [
      changedEntry("cat", "verb", () => undefined),
      "{this is not json",
      "",
      french,
      JSON.stringify({ pos: "noun", senses: [], word: "no language" }),
      changedEntry("able", "noun", () => undefined),
    ];

    const summary = await service.ingest({
      identity: "mixed",
      stream: streamOf(lines),
    });

    expect(summary).toMatchObject({
      entriesRead: 2,
      linesRead: 6,
      malformed: 2,
      otherLanguage: 1,
      wordsWritten: 2,
    });
    await expect(database.repository(Word).count()).resolves.toBe(2);
    await expect(committedLines("mixed")).resolves.toBe(6);
  });

  it("prunes the senses and lexicon pronunciations a re-ingested entry no longer has", async () => {
    expect.hasAssertions();

    await service.ingest({
      identity: "first snapshot",
      stream: streamOf([changedEntry("cat", "verb", () => undefined)]),
    });

    const before = await findWord("cat", "verb", 2);

    await database.repository(Pronunciation).insert({
      accent: "Backfilled",
      ipa: "/kat/",
      source: "pronunciation-dictionary",
      wordId: before.id,
    });

    await service.ingest({
      identity: "second snapshot",
      stream: streamOf([
        changedEntry("cat", "verb", (entry) => {
          entry["etymology_text"] = "Reworded.";
          entry["senses"] = (entry["senses"] as unknown[]).slice(0, 1);
          entry["sounds"] = [{ ipa: "/kæt/", tags: ["Revised"] }];
        }),
      ]),
    });

    const after = await findWord("cat", "verb", 2);

    expect(after.id).toBe(before.id);
    expect(after.etymology).toBe("Reworded.");
    expect(after.senses.map(({ position }) => position)).toStrictEqual([0]);
    expect(
      after.pronunciations.map(({ accent, ipa, source }) => [
        accent,
        ipa,
        source,
      ]),
    ).toStrictEqual([
      ["Backfilled", "/kat/", "pronunciation-dictionary"],
      ["Revised", "/kæt/", "lexicon"],
    ]);
  });

  it("rolls a failed batch back whole and leaves the checkpoint where it was", async () => {
    expect.hasAssertions();

    const lines = [
      changedEntry("cat", "verb", () => undefined),
      changedEntry("able", "noun", () => undefined),
      changedEntry("able", "verb", (entry) => {
        entry["word"] = "bad\u0000word";
      }),
    ];

    await expect(
      service.ingest({
        batchSize: 3,
        identity: "poisoned",
        stream: streamOf(lines),
      }),
    ).rejects.toThrow(/0x00/u);

    await expect(database.repository(Word).count()).resolves.toBe(0);
    await expect(committedLines("poisoned")).resolves.toBeUndefined();
  });

  it("ingests a snapshot file named by its file name and size, then resumes it", async () => {
    expect.hasAssertions();

    const first = await service.ingestFile(FIXTURE);
    const second = await service.ingestFile(FIXTURE);
    const checkpoint = await database
      .repository(IngestionCheckpoint)
      .findOneByOrFail({ committedLines: FIXTURE_ENTRIES });

    expect(first).toMatchObject({
      entriesRead: FIXTURE_ENTRIES,
      resumedFrom: 0,
    });
    expect(second).toMatchObject({
      entriesRead: 0,
      resumedFrom: FIXTURE_ENTRIES,
    });
    expect(checkpoint.source).toMatch(/^english-lexicon\.jsonl:\d+$/u);
  });
});
