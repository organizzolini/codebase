import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../../../testing/sempientor-database.fixture";
import { Word } from "../word/word.entities";

import { PhonotacticGap } from "./phonotactic-gap.entities";
import { SemanticGap } from "./semantic-gap.entities";
import { surveyKind } from "./survey.constants";
import { Survey } from "./survey.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/**
 * Round-trips phonotactic and semantic gaps through a throwaway Postgres
 * migrated by the real migrations, and asserts the phonotactic natural key and
 * the cascade from the survey.
 */
describe("survey gap entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a survey. */
  async function saveSurvey(): Promise<Survey> {
    const surveys = database.repository(Survey);

    return surveys.save(
      surveys.create({ kind: surveyKind.morphological, parameters: {} }),
    );
  }

  beforeAll(async () => {
    database = await startSempientorDatabase();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table phonotactic_gaps, semantic_gaps, surveys, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  it("round-trips a phonotactic gap with the word that occupies it", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const words = database.repository(Word);
    const word = await words.save(
      words.create({ lemma: "bat", partOfSpeech: "noun" }),
    );
    const gaps = database.repository(PhonotacticGap);
    const saved = await gaps.save(
      gaps.create({
        form: "bæt",
        score: 0.75,
        surveyId: survey.id,
        wordId: word.id,
      }),
    );

    await expect(gaps.findOneByOrFail({ id: saved.id })).resolves.toMatchObject(
      {
        form: "bæt",
        score: 0.75,
        surveyId: survey.id,
        wordId: word.id,
      },
    );
  });

  it("rejects a second phonotactic gap of one form in one survey", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const gaps = database.repository(PhonotacticGap);

    await gaps.insert({ form: "bæt", score: 0.5, surveyId: survey.id });

    await expect(
      gaps.insert({ form: "bæt", score: 0.6, surveyId: survey.id }),
    ).rejects.toThrow(/phonotactic_gaps_survey_form/);
  });

  it("round-trips a semantic gap and drops it with its survey", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const gaps = database.repository(SemanticGap);
    const saved = await gaps.save(
      gaps.create({
        cell: { axes: [0, 1] },
        occupiedNeighbors: 3,
        rank: 1,
        surveyId: survey.id,
      }),
    );

    await expect(gaps.findOneByOrFail({ id: saved.id })).resolves.toMatchObject(
      {
        cell: { axes: [0, 1] },
        occupiedNeighbors: 3,
        rank: 1,
      },
    );

    await database.repository(Survey).delete(survey.id);

    await expect(gaps.countBy({ surveyId: survey.id })).resolves.toBe(0);
  });
});
