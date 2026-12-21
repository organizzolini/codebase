import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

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
} from "../../../../../../../testing/coinages";
import { SelectShownService } from "../../../syntax/modules/select-shown/select-shown.service";

import { SurveyNotFoundError } from "./export-coinages.constants";
import { ExportCoinagesModule } from "./export-coinages.module";
import { ExportCoinagesService } from "./export-coinages.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe(ExportCoinagesService, () => {
  let database: DatabaseTestingModule;
  let service: ExportCoinagesService;
  let surveyId: string;
  let unPrefix: string;
  let happy: string;

  /** The forms exported, in order, from the default export of the survey. */
  async function exportedForms(
    input: { includeDecided?: boolean; includePending?: boolean } = {},
  ): Promise<string[]> {
    const { coinages } = await service.exportCoinages({
      ...input,
      surveyId,
    });

    return coinages.map(({ form }) => form);
  }

  /** Five readings a judge passed, scored so that their rank is the order below. */
  async function seedRanked(): Promise<string[]> {
    const forms = ["ardent", "bold", "candid", "daring", "eager"];

    for (const [index, form] of forms.entries()) {
      await seedReading(database.dataSource, {
        form,
        meaningVerdict: "passed",
        parts: [{ morphemeId: unPrefix }, { morphemeId: happy }],
        score: (5 - index) / 10,
        surveyId,
      });
    }

    return forms;
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [ExportCoinagesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ExportCoinagesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_parts, coinages, surveys, morphemes, words cascade",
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
      service.exportCoinages({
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
    const { text } = await service.exportCoinages({
      includeDecided: true,
      surveyId,
    });

    expect(text).toContain(`- Coinage: ${id}`);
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

    const selectShown = new SelectShownService();
    const kept = readings
      .map((reading, index) => ({
        form: `form${String.fromCodePoint(97 + index)}`,
        reading,
      }))
      .filter(
        ({ reading }) =>
          !reading.breaksSpelling &&
          !selectShown.isPlainExistingWord({
            newSense: reading.newSense,
            wordId: reading.existing,
          }),
      )
      .map(({ form }) => form);

    await expect(exportedForms()).resolves.toStrictEqual(kept);
    expect(kept.length).toBeGreaterThan(0);
  });

  it("takes a limited batch and pages through the rest without repeating", async () => {
    expect.hasAssertions();

    const forms = await seedRanked();
    const first = await service.exportCoinages({ limit: 2, surveyId });

    expect([first.exported, first.total]).toStrictEqual([2, 5]);
    expect(first.coinages.map(({ form }) => form)).toStrictEqual(
      forms.slice(0, 2),
    );

    const page = async (offset: number): Promise<string[]> => {
      const batch = await service.exportCoinages({
        limit: 2,
        offset,
        surveyId,
      });

      return batch.coinages.map(({ form }) => form);
    };

    await expect(page(2)).resolves.toStrictEqual(forms.slice(2, 4));
    await expect(page(4)).resolves.toStrictEqual(forms.slice(4));
  });

  it("reports the survivors when the offset is past the end", async () => {
    expect.hasAssertions();

    await seedRanked();

    const result = await service.exportCoinages({ offset: 100, surveyId });

    expect([result.exported, result.total]).toStrictEqual([0, 5]);
    expect(result.text).toContain(
      "- Exported: none, rank 101 is past the 5 surviving coinages",
    );
  });

  it("exports the same text twice for the same database state", async () => {
    expect.hasAssertions();

    await seedRanked();

    const first = await service.exportCoinages({ surveyId });
    const second = await service.exportCoinages({ surveyId });

    expect(second.text).toBe(first.text);
  });

  it("refuses an invalid batch", async () => {
    expect.hasAssertions();

    await expect(
      service.exportCoinages({ limit: 0, surveyId }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.exportCoinages({ limit: 1001, surveyId }),
    ).rejects.toThrow(ZodError);
    await expect(
      service.exportCoinages({ surveyId: "not-a-uuid" }),
    ).rejects.toThrow(ZodError);
  });
});
