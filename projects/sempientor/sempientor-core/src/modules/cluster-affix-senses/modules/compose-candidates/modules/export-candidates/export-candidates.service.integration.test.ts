import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  seedMorpheme,
  seedReading,
  seedSurvey,
  seedWord,
} from "../../../../../../../testing/coinage-readings";

import { isPlainExistingWord } from "../../compose-candidates.utilities";

import { SurveyNotFoundError } from "./export-candidates.constants";
import { ExportCandidatesModule } from "./export-candidates.module";
import { ExportCandidatesService } from "./export-candidates.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe(ExportCandidatesService, () => {
  let database: DatabaseTestingModule;
  let service: ExportCandidatesService;
  let surveyId: string;
  let unPrefix: string;
  let happy: string;

  /** The forms exported, in order, from the default export of the survey. */
  async function exportedForms(
    input: { includeDecided?: boolean; includePending?: boolean } = {},
  ): Promise<string[]> {
    const { candidates } = await service.exportCandidates({
      ...input,
      surveyId,
    });

    return candidates.map(({ form }) => form);
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [ExportCandidatesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ExportCandidatesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_reading_parts, coinage_readings, surveys, morpheme_forms, words cascade",
    );
    surveyId = await seedSurvey(database.dataSource, "export");
    unPrefix = await seedMorpheme(database.dataSource, "un", "prefix");
    happy = await seedMorpheme(database.dataSource, "happy", "root");
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("throws when the survey does not exist", async () => {
    expect.hasAssertions();

    await expect(
      service.exportCandidates({
        surveyId: "00000000-0000-4000-8000-000000000000",
      }),
    ).rejects.toBeInstanceOf(SurveyNotFoundError);
  });

  it("leaves out a reading that breaks spelling and a plain existing word", async () => {
    expect.hasAssertions();

    const wordId = await seedWord(database.dataSource, "unhappy");
    const parts = [{ morphemeId: unPrefix }, { morphemeId: happy }];

    await seedReading(database.dataSource, {
      breaksSpelling: true,
      form: "unnhappy",
      meaningVerdict: "passed",
      parts,
      score: 0.9,
      surveyId,
    });
    await seedReading(database.dataSource, {
      form: "unhappy",
      meaningVerdict: "passed",
      parts,
      score: 0.8,
      surveyId,
      wordId,
    });
    await seedReading(database.dataSource, {
      form: "unhappier",
      meaningVerdict: "passed",
      newSense: true,
      parts,
      score: 0.4,
      surveyId,
      wordId,
    });

    await expect(exportedForms()).resolves.toStrictEqual(["unhappier"]);
  });

  it("ranks by score, then form", async () => {
    expect.hasAssertions();

    const parts = [{ morphemeId: unPrefix }, { morphemeId: happy }];

    await seedReading(database.dataSource, {
      form: "unzeal",
      meaningVerdict: "passed",
      parts,
      score: 0.3,
      surveyId,
    });
    await seedReading(database.dataSource, {
      form: "unbeta",
      meaningVerdict: "passed",
      parts,
      score: 0.3,
      surveyId,
    });
    await seedReading(database.dataSource, {
      form: "unalpha",
      meaningVerdict: "passed",
      parts,
      score: 0.7,
      surveyId,
    });

    await expect(exportedForms()).resolves.toStrictEqual([
      "unalpha",
      "unbeta",
      "unzeal",
    ]);
  });

  it("leaves out decided readings unless asked, and unjudged ones unless asked", async () => {
    expect.hasAssertions();

    const parts = [{ morphemeId: unPrefix }, { morphemeId: happy }];

    await seedReading(database.dataSource, {
      form: "undecided",
      meaningVerdict: "passed",
      parts,
      surveyId,
    });
    await seedReading(database.dataSource, {
      form: "unapproved",
      meaningVerdict: "passed",
      parts,
      reviewDecision: "approved",
      surveyId,
    });
    await seedReading(database.dataSource, {
      form: "unjudged",
      parts,
      surveyId,
    });

    await expect(exportedForms()).resolves.toStrictEqual(["undecided"]);
    await expect(
      exportedForms({ includeDecided: true }),
    ).resolves.toStrictEqual(["unapproved", "undecided"]);
    await expect(
      exportedForms({ includePending: true }),
    ).resolves.toStrictEqual(["undecided", "unjudged"]);
  });

  it("writes the reading id, flags, parts and decision into the review text", async () => {
    expect.hasAssertions();

    const id = await seedReading(database.dataSource, {
      definition: "not happy",
      form: "unhappy",
      meaningVerdict: "passed",
      newSense: true,
      partOfSpeechMatches: true,
      parts: [{ morphemeId: unPrefix }, { morphemeId: happy }],
      reviewDecision: "approved",
      score: 0.5,
      surveyId,
    });
    const { text } = await service.exportCandidates({
      includeDecided: true,
      surveyId,
    });

    expect(text).toContain(`- Candidate: ${id}`);
    expect(text).toContain("- Flags: new sense, part of speech matches");
    expect(text).toContain("  - un (prefix)");
    expect(text).toContain("  - happy (root)");
    expect(text).toContain("- Meaning verdict: passed");
    expect(text).toContain("- Decision: approved");
    expect(text).toContain("- Definition: not happy");
  });

  it("shows exactly the readings the shared rule keeps, for every flag combination", async () => {
    expect.hasAssertions();

    const wordId = await seedWord(database.dataSource, "unhappy");
    const readings = [false, true].flatMap((breaksSpelling) =>
      [null, wordId].flatMap((existing) =>
        [false, true].map((newSense) => ({
          breaksSpelling,
          existing,
          newSense,
        })),
      ),
    );

    for (const [index, reading] of readings.entries()) {
      await seedReading(database.dataSource, {
        breaksSpelling: reading.breaksSpelling,
        form: `form${String.fromCodePoint(97 + index)}`,
        meaningVerdict: "passed",
        newSense: reading.newSense,
        parts: [{ morphemeId: unPrefix }, { morphemeId: happy }],
        surveyId,
        wordId: reading.existing,
      });
    }

    const kept = readings
      .map((reading, index) => ({
        form: `form${String.fromCodePoint(97 + index)}`,
        reading,
      }))
      .filter(
        ({ reading }) =>
          !reading.breaksSpelling &&
          !isPlainExistingWord({
            newSense: reading.newSense,
            wordId: reading.existing,
          }),
      )
      .map(({ form }) => form);

    await expect(exportedForms()).resolves.toStrictEqual(kept);
    expect(kept.length).toBeGreaterThan(0);
  });
});
