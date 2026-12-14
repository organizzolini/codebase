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

import { RenderDictionaryModule } from "./render-dictionary.module";
import { RenderDictionaryService } from "./render-dictionary.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe(RenderDictionaryService, () => {
  let database: DatabaseTestingModule;
  let service: RenderDictionaryService;
  let surveyId: string;
  let unPrefix: string;
  let happy: string;

  /** The headwords of the rendered dictionary, in order. */
  async function headwords(): Promise<string[]> {
    const { text } = await service.renderDictionary();

    return text
      .split("\n")
      .filter((line) => line.startsWith("## "))
      .map((line) => line.slice(3));
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [RenderDictionaryModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(RenderDictionaryService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table coinage_reading_parts, coinage_readings, surveys, morpheme_forms, words cascade",
    );
    surveyId = await seedSurvey(database.dataSource, "dictionary");
    unPrefix = await seedMorpheme(database.dataSource, "un", "prefix");
    happy = await seedMorpheme(database.dataSource, "happy", "root");
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("says so when no reading is approved with a definition", async () => {
    expect.hasAssertions();

    const { count, text } = await service.renderDictionary();

    expect(count).toBe(0);
    expect(text).toContain("No coinages have been recorded yet.");
  });

  it("lists an approved reading that breaks spelling", async () => {
    expect.hasAssertions();

    await seedReading(database.dataSource, {
      breaksSpelling: true,
      definition: "not happy at all",
      form: "unnnhappy",
      parts: [{ morphemeId: unPrefix }, { morphemeId: happy }],
      reviewDecision: "approved",
      surveyId,
    });

    await expect(headwords()).resolves.toStrictEqual(["unnnhappy"]);
  });

  it("lists an approved reading that is an existing word", async () => {
    expect.hasAssertions();

    const wordId = await seedWord(database.dataSource, "unhappy");

    await seedReading(database.dataSource, {
      definition: "not happy",
      form: "unhappy",
      parts: [{ morphemeId: unPrefix }, { morphemeId: happy }],
      reviewDecision: "approved",
      surveyId,
      wordId,
    });

    await expect(headwords()).resolves.toStrictEqual(["unhappy"]);
  });

  it("leaves out readings not approved or without a definition", async () => {
    expect.hasAssertions();

    await seedReading(database.dataSource, {
      definition: "pending",
      form: "unpending",
      parts: [{ morphemeId: unPrefix }],
      surveyId,
    });
    await seedReading(database.dataSource, {
      definition: null,
      form: "unundefined",
      parts: [{ morphemeId: unPrefix }],
      reviewDecision: "approved",
      surveyId,
    });
    await seedReading(database.dataSource, {
      definition: "rejected",
      form: "unrejected",
      parts: [{ morphemeId: unPrefix }],
      reviewDecision: "rejected",
      surveyId,
    });

    await expect(headwords()).resolves.toStrictEqual([]);
  });
});
