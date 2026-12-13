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
import { AssayCandidatesModule } from "../../assay-candidates.module";
import { AssayCandidatesService } from "../../assay-candidates.service";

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

// Forms a lemma spells (unkind, undo, UNWRAP in capitals), forms only the corpus spells
// (unfasten, and unseemly from its Unseemly), and gaps.
/** Eight candidate forms: five attested, three gaps. */
const FORMS = [
  "unkind",
  "UNWRAP",
  "undo",
  "unfasten",
  "unseemly",
  "unnew",
  "unsinge",
  "wraper",
];

describe(AttestCandidatesService, () => {
  let database: DatabaseTestingModule;
  let service: AttestCandidatesService;
  let surveyId: string;
  let wordLines: string[];

  /** Inserts candidates with these forms into a survey. */
  async function addCandidates(survey: string, forms: string[]): Promise<void> {
    await database.dataSource.query(
      `insert into candidates (survey_id, form) select $1, f from unnest($2::text[]) as t(f)`,
      [survey, forms],
    );
  }

  /** Every candidate of a survey with its recorded verdict and source, by form. */
  async function recorded(
    survey = surveyId,
  ): Promise<Record<string, [null | string, null | string]>> {
    const rows = await database.dataSource.query<
      {
        attestation_source: null | string;
        attestation_verdict: null | string;
        form: string;
      }[]
    >(
      `select form, attestation_verdict, attestation_source from candidates
        where survey_id = $1 order by form`,
      [survey],
    );

    return Object.fromEntries(
      rows.map((row) => [
        row.form,
        [row.attestation_verdict, row.attestation_source],
      ]),
    );
  }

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
      imports: [AssayCandidatesModule, AttestCandidatesModule, IngestionModule],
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

    const [survey] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{}')
       returning id`,
    );

    surveyId = survey?.id ?? "";
    await addCandidates(surveyId, FORMS);
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("fails a form the lexicon or the corpus attests, whatever its case, and passes a gap", async () => {
    expect.hasAssertions();

    await expect(service.attestCandidates({ surveyId })).resolves.toStrictEqual(
      {
        assayed: FORMS.length,
        both: 1,
        corpusOnly: 2,
        lexiconOnly: 2,
        passed: 3,
      },
    );
    await expect(recorded()).resolves.toStrictEqual({
      undo: ["failed", "both"],
      unfasten: ["failed", "corpus"],
      unkind: ["failed", "lexicon"],
      unnew: ["passed", null],
      unseemly: ["failed", "corpus"],
      unsinge: ["passed", null],
      UNWRAP: ["failed", "lexicon"],
      wraper: ["passed", null],
    });
  });

  it("keeps a failed candidate and finds it by its verdict", async () => {
    expect.hasAssertions();

    await service.attestCandidates({ surveyId });

    const assay = database.module.get(AssayCandidatesService);
    const failed = await assay.narrowCandidates({
      attestation: "failed",
      surveyId,
    });
    const counted = await database.dataSource.query<{ count: string }[]>(
      "select count(*) from candidates where survey_id = $1",
      [surveyId],
    );

    expect(failed.map(({ form }) => form).toSorted()).toStrictEqual(
      ["UNWRAP", "undo", "unfasten", "unkind", "unseemly"].toSorted(),
    );
    expect(Number(counted[0]?.count)).toBe(FORMS.length);
  });

  it("assays only the pending candidates on a rerun and never revises a verdict", async () => {
    expect.hasAssertions();

    await service.attestCandidates({ surveyId });
    await service.loadFrequenciesFile({
      path: await writeLinesFile(["wraper\t7"], "tsv"),
    });
    await addCandidates(surveyId, ["unfair", "unfairly"]);

    await expect(service.attestCandidates({ surveyId })).resolves.toStrictEqual(
      { assayed: 2, both: 0, corpusOnly: 0, lexiconOnly: 1, passed: 1 },
    );
    await expect(recorded()).resolves.toMatchObject({
      unfair: ["failed", "lexicon"],
      unfairly: ["passed", null],
      wraper: ["passed", null],
    });
    await expect(service.attestCandidates({ surveyId })).resolves.toStrictEqual(
      { assayed: 0, both: 0, corpusOnly: 0, lexiconOnly: 0, passed: 0 },
    );
  });

  it("counts a corpus word as attesting only at the occurrence floor", async () => {
    expect.hasAssertions();

    await service.attestCandidates({ minimumOccurrences: 2, surveyId });

    await expect(recorded()).resolves.toMatchObject({
      unfasten: ["failed", "corpus"],
      unseemly: ["passed", null],
    });
  });

  it("reaches the same verdicts in small batches", async () => {
    expect.hasAssertions();

    await service.attestCandidates({ batchSize: 3, surveyId });

    await expect(recorded()).resolves.toMatchObject({
      undo: ["failed", "both"],
      unnew: ["passed", null],
      UNWRAP: ["failed", "lexicon"],
    });
  });

  it("assays in the survey's language, so another language's lexicon and corpus do not attest", async () => {
    expect.hasAssertions();

    const [german] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{"language":"de"}')
       returning id`,
    );
    const germanId = german?.id ?? "";

    await addCandidates(germanId, ["unkind", "unfasten"]);
    await service.attestCandidates({ surveyId: germanId });

    await expect(recorded(germanId)).resolves.toStrictEqual({
      unfasten: ["passed", null],
      unkind: ["passed", null],
    });
  });

  it("attests a German word and a German corpus row in the German survey", async () => {
    expect.hasAssertions();

    // Disclosed test input: a German lemma and corpus row, written for this test.
    await database.dataSource.query(
      `insert into words (language, lemma, part_of_speech) values ('de', 'Bank', 'noun')`,
    );
    await service.loadFrequenciesFile({
      language: "de",
      path: await writeLinesFile(["hand\t2"], "tsv"),
    });

    const [german] = await database.dataSource.query<{ id: string }[]>(
      `insert into surveys (kind, parameters) values ('morphological', '{"language":"de"}')
       returning id`,
    );
    const germanId = german?.id ?? "";

    await addCandidates(germanId, ["bank", "hand", "unkind"]);
    await service.attestCandidates({ surveyId: germanId });

    await expect(recorded(germanId)).resolves.toStrictEqual({
      bank: ["failed", "lexicon"],
      hand: ["failed", "corpus"],
      unkind: ["passed", null],
    });
  });

  it("attests against the lexicon alone when no corpus is loaded", async () => {
    expect.hasAssertions();

    await database.dataSource.query("truncate table corpus_frequencies");
    await service.attestCandidates({ surveyId });

    await expect(recorded()).resolves.toMatchObject({
      undo: ["failed", "lexicon"],
      unfasten: ["passed", null],
    });
  });

  it("rejects an unknown survey and invalid input", async () => {
    expect.hasAssertions();

    await expect(
      service.attestCandidates({
        surveyId: "019b0000-0000-7000-8000-000000000001",
      }),
    ).rejects.toThrow("does not exist");
    await expect(
      service.attestCandidates({ batchSize: 0, surveyId }),
    ).rejects.toThrow(ZodError);
  });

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
