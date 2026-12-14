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

  /** Approves each form with its definition, as a reading of its own. */
  async function approve(definitions: Record<string, string>): Promise<void> {
    for (const [form, definition] of Object.entries(definitions)) {
      await seedReading(database.dataSource, {
        definition,
        form,
        parts: [{ morphemeId: happy }],
        reviewDecision: "approved",
        surveyId,
      });
    }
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

  it("renders the same bytes every time, with no timestamp or id", async () => {
    expect.hasAssertions();

    await approve({ fairer: "Fairer than fair.", unnew: "Not new." });

    const first = await service.renderDictionary();
    const second = await service.renderDictionary();

    expect(second.text).toBe(first.text);
    expect(first.text).not.toMatch(/\d{4}-\d{2}-\d{2}/u);
    expect(first.text).not.toMatch(/[\da-f]{8}-[\da-f]{4}-/u);
  });

  it("orders by word whatever order the coinages were recorded in", async () => {
    expect.hasAssertions();

    await approve({ kinder: "Kind.", unnew: "Not new.", wraper: "A wrapper." });
    await approve({ fairer: "Fair." });

    await expect(headwords()).resolves.toStrictEqual([
      "fairer",
      "kinder",
      "unnew",
      "wraper",
    ]);
  });

  it("renders the same bytes however a word's equal definitions with different derivations were recorded", async () => {
    expect.hasAssertions();

    const withPrefix = {
      morphemeId: unPrefix,
    };
    const bare = { morphemeId: happy };

    await seedReading(database.dataSource, {
      definition: "Not new.",
      form: "unnew",
      parts: [withPrefix, bare],
      reviewDecision: "approved",
      surveyId,
    });
    await seedReading(database.dataSource, {
      definition: "Not new.",
      form: "unnew",
      parts: [bare],
      reviewDecision: "approved",
      surveyId,
    });

    const forwards = await service.renderDictionary();

    await database.dataSource.query("delete from coinage_readings");
    await seedReading(database.dataSource, {
      definition: "Not new.",
      form: "unnew",
      parts: [bare],
      reviewDecision: "approved",
      surveyId,
    });
    await seedReading(database.dataSource, {
      definition: "Not new.",
      form: "unnew",
      parts: [withPrefix, bare],
      reviewDecision: "approved",
      surveyId,
    });

    const backwards = await service.renderDictionary();

    expect(forwards.text).toContain("**2.** Not new.");
    expect(backwards.text).toBe(forwards.text);
  });
});
