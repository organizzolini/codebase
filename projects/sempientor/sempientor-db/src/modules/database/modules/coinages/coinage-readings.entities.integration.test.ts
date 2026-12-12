import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Word } from "../lexicon/lexicon.entities";
import { MorphemeForm } from "../morphemes/morphemes.entities";
import { Survey, surveyKind } from "../surveys/surveys.entities";

import {
  CoinageReading,
  CoinageReadingPart,
} from "./coinage-readings.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The scores of a reading, each in the closed unit interval. */
const SCORES = {
  familiarity: 0.4,
  productivity: 0.2,
  score: 0.3,
  typicality: 0.6,
} as const;

/**
 * Round-trips coinage readings and their parts through a throwaway Postgres
 * migrated by the real migrations, and asserts the defaults, the unit-interval
 * checks and the natural keys.
 */
describe("coinage readings entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a survey. */
  async function saveSurvey(): Promise<Survey> {
    const surveys = database.repository(Survey);

    return surveys.save(
      surveys.create({ kind: surveyKind.morphological, parameters: {} }),
    );
  }

  /** The columns of a reading that has no flags, judgment or neighbors. */
  function reading(
    surveyId: string,
    form: string,
    partsKey: string,
  ): Pick<CoinageReading, "form" | "partsKey" | "surveyId"> & typeof SCORES {
    return { form, partsKey, surveyId, ...SCORES };
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_reading_parts, coinage_readings, morpheme_forms, surveys, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a reading with the neutral judge rating and false flags", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const readings = database.repository(CoinageReading);
    const saved = await readings.save(
      readings.create(reading(survey.id, "unkindly", "a:b")),
    );

    await expect(
      readings.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      breaksSpelling: false,
      definition: null,
      form: "unkindly",
      judgeRating: 0.5,
      meaningVerdict: null,
      nearestWordId: null,
      newSense: false,
      partOfSpeechMatches: false,
      partsKey: "a:b",
      reviewDecision: null,
      score: 0.3,
      surveyId: survey.id,
      wordId: null,
    });
  });

  it("defaults the four component scores to zero and the judge rating to one half", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const readings = database.repository(CoinageReading);

    await readings.insert({
      form: "unkindly",
      partsKey: "a:b",
      surveyId: survey.id,
    });

    await expect(
      readings.findOneByOrFail({ form: "unkindly" }),
    ).resolves.toMatchObject({
      familiarity: 0,
      judgeRating: 0.5,
      productivity: 0,
      score: 0,
      typicality: 0,
    });
  });

  it("stores a gloss embedding and the model that made it", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const readings = database.repository(CoinageReading);
    const saved = await readings.save(
      readings.create({
        ...reading(survey.id, "unkindly", "a:b"),
        glossEmbedding: Array.from({ length: 4096 }, () => 0.5),
        glossEmbeddingModel: "embed-model",
      }),
    );
    const stored = await readings.findOneOrFail({
      select: { glossEmbedding: true, id: true },
      where: { id: saved.id },
    });

    expect(stored.glossEmbedding).toHaveLength(4096);
  });

  it("keeps a reading beside a word, its nearest word and a verdict", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const words = database.repository(Word);
    const word = await words.save(
      words.create({ lemma: "unkindly", partOfSpeech: "adverb" }),
    );
    const readings = database.repository(CoinageReading);
    const saved = await readings.save(
      readings.create({
        ...reading(survey.id, "unkindly", "a:b"),
        breaksSpelling: true,
        judgeRating: 0.9,
        meaningVerdict: "passed",
        nearestWordId: word.id,
        nearestWordSimilarity: 0.88,
        newSense: true,
        reviewDecision: "approved",
        wordId: word.id,
      }),
    );

    await expect(
      readings.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      breaksSpelling: true,
      judgeRating: 0.9,
      meaningVerdict: "passed",
      nearestWordId: word.id,
      nearestWordSimilarity: 0.88,
      newSense: true,
      reviewDecision: "approved",
      wordId: word.id,
    });
  });

  it("rejects a repeated survey, form and parts key and allows another parts key", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const readings = database.repository(CoinageReading);

    await readings.insert(reading(survey.id, "unkindly", "a:b"));

    await expect(
      readings.insert(reading(survey.id, "unkindly", "a:b")),
    ).rejects.toThrow(/coinage_readings_survey_form_parts_key/);
    await expect(
      readings.insert(reading(survey.id, "unkindly", "a:c")),
    ).resolves.toBeDefined();
  });

  it.each([
    "score",
    "productivity",
    "typicality",
    "familiarity",
    "judgeRating",
  ])("rejects a %s outside zero to one", async (column) => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const readings = database.repository(CoinageReading);

    await expect(
      readings.insert({
        ...reading(survey.id, "unkindly", "a:b"),
        [column]: 1.5,
      }),
    ).rejects.toThrow(/coinage_readings_.*_unit_interval/);
  });

  it("round-trips ordered parts and cascades them with the reading", async () => {
    expect.hasAssertions();

    const survey = await saveSurvey();
    const morphemes = database.repository(MorphemeForm);
    const morpheme = await morphemes.save(
      morphemes.create({ form: "ly", kind: "suffix" }),
    );
    const readings = database.repository(CoinageReading);
    const saved = await readings.save(
      readings.create(reading(survey.id, "unkindly", "a:b")),
    );
    const parts = database.repository(CoinageReadingPart);

    await parts.insert({
      coinageId: saved.id,
      morphemeId: morpheme.id,
      position: 0,
    });

    await expect(
      parts.insert({
        coinageId: saved.id,
        morphemeId: morpheme.id,
        position: 0,
      }),
    ).rejects.toThrow(/coinage_reading_parts_coinage_position/);
    await expect(
      parts.findOneByOrFail({ coinageId: saved.id }),
    ).resolves.toMatchObject({
      morphemeId: morpheme.id,
      position: 0,
      senseId: null,
    });

    await readings.delete(saved.id);

    await expect(parts.countBy({ coinageId: saved.id })).resolves.toBe(0);
  });
});
