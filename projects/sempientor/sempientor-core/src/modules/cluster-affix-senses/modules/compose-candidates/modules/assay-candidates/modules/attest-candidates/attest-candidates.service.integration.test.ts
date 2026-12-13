import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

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
} from "../../../../../../../../../testing/line-files";
import { IngestionModule } from "../../../../../../../ingestion/ingestion.module";
import { IngestionService } from "../../../../../../../ingestion/ingestion.service";

import { AttestCandidatesModule } from "./attest-candidates.module";
import { AttestCandidatesService } from "./attest-candidates.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The distinct tokens the fixture corpus counts. */
const FIXTURE_WORDS = 117;

/** The fixtures directory of the project. */
const FIXTURES = path.join(
  import.meta.dirname,
  "../../../../../../../../../testing/fixtures",
);

/** Genuine counts of the words in the glosses of the fixture lexicon. */
const CORPUS_FILE = path.join(FIXTURES, "corpus-frequencies.tsv");

describe(AttestCandidatesService, () => {
  let database: DatabaseTestingModule;
  let service: AttestCandidatesService;
  let wordLines: string[];

  /** The stored count of a word in a language, if any. */
  async function occurrencesOf(
    word: string,
    language = "en",
  ): Promise<number | undefined> {
    const [row] = await database.dataSource.query<{ occurrences: string }[]>(
      "select occurrences from corpus_frequencies where language = $1 and word = $2",
      [language, word],
    );

    return row === undefined ? undefined : Number(row.occurrences);
  }

  beforeAll(async () => {
    const lexicon = await readFile(
      path.join(FIXTURES, "affix-sense-lexicon.jsonl"),
      "utf8",
    );

    wordLines = lexicon.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [AttestCandidatesModule, IngestionModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(AttestCandidatesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table surveys, corpus_frequencies, senses, pronunciations, words cascade",
    );
    await database.module
      .get(IngestionService)
      .ingestFile(await writeLinesFile(wordLines));
    await service.loadFrequenciesFile({ path: CORPUS_FILE });
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  describe("loading a corpus", () => {
    /** A corpus file of `lines`; the counts below are synthetic, written for this test. */
    async function corpusOf(...lines: string[]): Promise<string> {
      return writeLinesFile(lines, "tsv");
    }

    beforeEach(async () => {
      await database.dataSource.query("truncate table corpus_frequencies");
    });

    it("loads the fixture corpus file with its counts", async () => {
      expect.hasAssertions();

      await expect(
        service.loadFrequenciesFile({ path: CORPUS_FILE }),
      ).resolves.toStrictEqual({
        linesRead: FIXTURE_WORDS,
        malformed: 0,
        resumedFrom: 0,
        rowsWritten: FIXTURE_WORDS,
      });
      await expect(occurrencesOf("undo")).resolves.toBe(3);
      await expect(occurrencesOf("Unseemly")).resolves.toBe(1);
      await expect(occurrencesOf("unseemly")).resolves.toBeUndefined();
    });

    it("writes the same counts when a finished file loads again", async () => {
      expect.hasAssertions();

      await service.loadFrequenciesFile({ path: CORPUS_FILE });

      await expect(
        service.loadFrequenciesFile({ path: CORPUS_FILE }),
      ).resolves.toStrictEqual({
        linesRead: FIXTURE_WORDS,
        malformed: 0,
        resumedFrom: 0,
        rowsWritten: FIXTURE_WORDS,
      });
      await expect(occurrencesOf("undo")).resolves.toBe(3);
    });

    /** Twelve corpus lines, the eighth carrying `word` in place of its own. */
    function corpusLines(word = "word7"): string[] {
      return Array.from({ length: 12 }, (_, index) =>
        index === 7 ? `${word}\t8` : `word${index}\t${index + 1}`,
      );
    }

    /** Every stored count, in order. */
    async function snapshot(): Promise<unknown[]> {
      return database.dataSource.query(
        "select language, word, occurrences::text from corpus_frequencies order by 1, 2",
      );
    }

    it("resumes at the committed byte offset and ends as a clean run does", async () => {
      expect.hasAssertions();

      await service.loadFrequenciesFile({
        batchSize: 3,
        path: await corpusOf(...corpusLines("x0")),
      });

      const clean = await snapshot();

      await database.dataSource.query("truncate table corpus_frequencies");

      const file = await corpusOf(...corpusLines("x\u0000"));

      await expect(
        service.loadFrequenciesFile({ batchSize: 3, path: file }),
      ).rejects.toThrow(/0x00/u);

      await healFile(file);

      await expect(
        service.loadFrequenciesFile({ batchSize: 3, path: file }),
      ).resolves.toMatchObject({
        linesRead: 6,
        resumedFrom: 6,
        rowsWritten: 6,
      });
      await expect(snapshot()).resolves.toStrictEqual(clean);
      await expect(
        database.dataSource.query(
          "select count(*) c from ingestion_checkpoints",
        ),
      ).resolves.toStrictEqual([{ c: "0" }]);
    });

    it("a changed file size starts a new thread", async () => {
      expect.hasAssertions();

      const file = await corpusOf(...corpusLines("x\u0000"));

      await expect(
        service.loadFrequenciesFile({ batchSize: 3, path: file }),
      ).rejects.toThrow(/0x00/u);

      await healFile(file);
      await appendFile(file, "word99\t1\n");

      await expect(
        service.loadFrequenciesFile({ batchSize: 3, path: file }),
      ).resolves.toMatchObject({ linesRead: 13, resumedFrom: 0 });
    });

    it("a changed language starts a new thread", async () => {
      expect.hasAssertions();

      const file = await corpusOf(...corpusLines("x\u0000"));

      await expect(
        service.loadFrequenciesFile({ batchSize: 3, path: file }),
      ).rejects.toThrow(/0x00/u);

      await healFile(file);

      await expect(
        service.loadFrequenciesFile({
          batchSize: 3,
          language: "de",
          path: file,
        }),
      ).resolves.toMatchObject({ linesRead: 12, resumedFrom: 0 });
    });

    it("skips blank and malformed lines and lets the last of a repeated word win", async () => {
      expect.hasAssertions();

      await expect(
        service.loadFrequenciesFile({
          path: await corpusOf(
            "alpha\t5",
            "",
            "beta",
            "alpha\t9",
            "gamma\tmany",
          ),
        }),
      ).resolves.toStrictEqual({
        linesRead: 5,
        malformed: 2,
        resumedFrom: 0,
        rowsWritten: 1,
      });
      await expect(occurrencesOf("alpha")).resolves.toBe(9);
    });

    it("writes nothing for a batch of blank and malformed lines", async () => {
      expect.hasAssertions();

      await expect(
        service.loadFrequenciesFile({ path: await corpusOf("", "alpha") }),
      ).resolves.toStrictEqual({
        linesRead: 2,
        malformed: 1,
        resumedFrom: 0,
        rowsWritten: 0,
      });
      await expect(occurrencesOf("alpha")).resolves.toBeUndefined();
    });

    it("overwrites a changed count when a new snapshot reloads, and keeps languages apart", async () => {
      expect.hasAssertions();

      await service.loadFrequenciesFile({
        path: await corpusOf("alpha\t5", "beta\t2"),
      });
      await service.loadFrequenciesFile({
        path: await corpusOf("alpha\t7", "beta\t2"),
      });
      await service.loadFrequenciesFile({
        language: "de",
        path: await corpusOf("alpha\t1"),
      });

      await expect(occurrencesOf("alpha")).resolves.toBe(7);
      await expect(occurrencesOf("beta")).resolves.toBe(2);
      await expect(occurrencesOf("alpha", "de")).resolves.toBe(1);
    });

    it("commits in batches and holds a count past 32 bits", async () => {
      expect.hasAssertions();

      await expect(
        service.loadFrequenciesFile({
          batchSize: 2,
          path: await corpusOf("alpha\t5000000000", "beta\t1", "gamma\t2"),
        }),
      ).resolves.toMatchObject({ linesRead: 3, rowsWritten: 3 });
      await expect(occurrencesOf("alpha")).resolves.toBe(5_000_000_000);
    });

    it("rejects an empty language", async () => {
      expect.hasAssertions();

      await expect(
        service.loadFrequenciesFile({
          language: "",
          path: await corpusOf("alpha\t5"),
        }),
      ).rejects.toThrow(ZodError);
    });
  });
});
