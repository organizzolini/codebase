import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../../../testing/sempientor-database.fixture";

import { surveyKind } from "./survey.constants";
import { Survey } from "./survey.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The parameters a morphological survey ran under in these tests. */
const PARAMETERS = { maximumDepth: 2, minimumProductivity: 0.1 };

/**
 * Round-trips surveys through a throwaway Postgres migrated by the real
 * migrations, and asserts the kind enum and the natural key.
 */
describe("survey entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a survey of the morphological kind under parameters. */
  async function saveSurvey(
    parameters: Record<string, unknown> = PARAMETERS,
  ): Promise<Survey> {
    const surveys = database.repository(Survey);

    return surveys.save(
      surveys.create({ kind: surveyKind.morphological, parameters }),
    );
  }

  beforeAll(async () => {
    database = await startSempientorDatabase();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query("truncate table surveys cascade");
  });

  afterAll(async () => {
    await database.close();
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  it("round-trips a survey with its kind, parameters and creation time", async () => {
    expect.hasAssertions();

    const saved = await saveSurvey();
    const found = await database
      .repository(Survey)
      .findOneByOrFail({ id: saved.id });

    expect(found).toMatchObject({
      kind: "morphological",
      parameters: PARAMETERS,
    });
    expect(found.createdAt).toBeInstanceOf(Date);
  });

  it("lets an upsert by kind and parameters keep one survey", async () => {
    expect.hasAssertions();

    const saved = await saveSurvey();

    await database
      .repository(Survey)
      .upsert({ kind: surveyKind.morphological, parameters: PARAMETERS }, [
        "kind",
        "parameters",
      ]);
    await saveSurvey({ maximumDepth: 3 });

    await expect(database.repository(Survey).count()).resolves.toBe(2);
    await expect(
      database.repository(Survey).countBy({ id: saved.id }),
    ).resolves.toBe(1);
  });

  it("rejects an unknown survey kind", async () => {
    expect.hasAssertions();

    await expect(
      database.dataSource.query(
        "insert into surveys (kind, parameters) values ('astrological', '{}')",
      ),
    ).rejects.toThrow(/invalid input value for enum/u);
  });
});
