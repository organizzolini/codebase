import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CheckpointerModule } from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  Pronunciation,
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
  Sense,
  Word,
} from "@codebase/sempientor-db";

import {
  healFile,
  removeLineFiles,
  writeLinesFile,
} from "../../../../../testing/line-files";

import { IngestionModule } from "./ingestion.module";
import { IngestionService } from "./ingestion.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

// 36 entries in the extract's order, 35 distinct words because two `tables`
// nouns share a natural key.
/** A genuine slice of the kaikki.org English extract. */
const FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/wiktionary/english-lexicon.jsonl",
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

  /** The line with `word` in place of its own. */
  function withWord(line: string, word: string): string {
    const entry = JSON.parse(line) as Record<string, unknown>;

    entry["word"] = word;

    return JSON.stringify(entry);
  }

  /** The line with a NUL in its word, which Postgres rejects. */
  function withNul(line: string): string {
    return withWord(line, "x\u0000y");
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
      order: {
        pronunciations: { ipa: "ASC" },
        senses: { position: "ASC" },
      },
      relations: { pronunciations: true, senses: true },
      where: { etymologyNumber, lemma, partOfSpeech },
    });

    return word;
  }

  beforeAll(async () => {
    fixtureLines = await readFixtureLines();
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        IngestionModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(IngestionService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table pronunciations, senses, words cascade",
    );
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("writes every entry of the fixture lexicon and summarizes the run", async () => {
    expect.hasAssertions();

    const summary = await service.ingestFile(FIXTURE, { batchSize: 8 });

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
  });

  it("carries a word's definitions, etymology, pronunciation and hyphenation", async () => {
    expect.hasAssertions();

    await service.ingestFile(FIXTURE);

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

    await service.ingestFile(FIXTURE);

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

    await service.ingestFile(FIXTURE);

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

    await service.ingestFile(FIXTURE);

    const abolitionist = await findWord("abolitionist", "adj");
    const tables = await findWord("tables", "noun");

    expect(abolitionist.senses[1]?.gloss).toBe(
      "In favor of the abolition of any particular institution or practice.: In favor of the abolition of slavery.",
    );
    expect(tables.senses).toHaveLength(3);
  });

  it("writes nothing new when the same file is ingested again", async () => {
    expect.hasAssertions();

    await service.ingestFile(FIXTURE, { batchSize: 8 });

    const before = await snapshot();
    const rewritten = await service.ingestFile(FIXTURE, { batchSize: 8 });

    expect(rewritten).toMatchObject({
      entriesRead: FIXTURE_ENTRIES,
      resumedFrom: 0,
    });
    await expect(snapshot()).resolves.toStrictEqual(before);
  });

  it("resumes at the committed byte offset and ends as a clean run does", async () => {
    expect.hasAssertions();

    const healed = fixtureLines.map((line, index) =>
      index === 12 ? withWord(line, "x0y") : line,
    );

    await service.ingestFile(await writeLinesFile(healed), { batchSize: 5 });

    const clean = await snapshot();

    await database.dataSource.query(
      "truncate table pronunciations, senses, words cascade",
    );

    const lines = fixtureLines.map((line, index) =>
      index === 12 ? withNul(line) : line,
    );
    const file = await writeLinesFile(lines);

    await expect(service.ingestFile(file, { batchSize: 5 })).rejects.toThrow(
      /0x00/u,
    );
    await expect(database.repository(Word).count()).resolves.toBeLessThan(
      FIXTURE_WORDS,
    );

    await healFile(file);

    const resumed = await service.ingestFile(file, { batchSize: 5 });

    expect(resumed).toMatchObject({
      entriesRead: FIXTURE_ENTRIES - 10,
      linesRead: FIXTURE_ENTRIES - 10,
      resumedFrom: 10,
    });
    await expect(snapshot()).resolves.toStrictEqual(clean);
  });

  it("a changed file size starts a new thread", async () => {
    expect.hasAssertions();

    const file = await writeLinesFile(
      fixtureLines
        .slice(0, 12)
        .map((line, index) => (index === 7 ? withNul(line) : line)),
    );

    await expect(service.ingestFile(file, { batchSize: 5 })).rejects.toThrow(
      /0x00/u,
    );

    await healFile(file);
    await appendFile(file, `${fixtureLines[12] ?? ""}\n`);

    const grown = await service.ingestFile(file, { batchSize: 5 });

    expect(grown).toMatchObject({ linesRead: 13, resumedFrom: 0 });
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

    const summary = await service.ingestFile(await writeLinesFile(lines));

    expect(summary).toMatchObject({
      entriesRead: 2,
      linesRead: 6,
      malformed: 2,
      otherLanguage: 1,
      wordsWritten: 2,
    });
    await expect(database.repository(Word).count()).resolves.toBe(2);
  });

  it("prunes the senses and lexicon pronunciations a re-ingested entry no longer has", async () => {
    expect.hasAssertions();

    await service.ingestFile(
      await writeLinesFile([changedEntry("cat", "verb", () => undefined)]),
    );

    const before = await findWord("cat", "verb", 2);

    await database.repository(Pronunciation).insert({
      accent: "Backfilled",
      ipa: "/kat/",
      source: "pronunciation-dictionary",
      wordId: before.id,
    });

    await service.ingestFile(
      await writeLinesFile([
        changedEntry("cat", "verb", (entry) => {
          entry["etymology_text"] = "Reworded.";
          entry["senses"] = (entry["senses"] as unknown[]).slice(0, 1);
          entry["sounds"] = [{ ipa: "/kæt/", tags: ["Revised"] }];
        }),
      ]),
    );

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

  it("rolls a failed batch back whole and leaves the thread where it was", async () => {
    expect.hasAssertions();

    const lines = [
      changedEntry("cat", "verb", () => undefined),
      changedEntry("able", "noun", () => undefined),
      withNul(changedEntry("able", "verb", () => undefined)),
    ];

    await expect(
      service.ingestFile(await writeLinesFile(lines), { batchSize: 3 }),
    ).rejects.toThrow(/0x00/u);

    await expect(database.repository(Word).count()).resolves.toBe(0);
  });
});
