import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import { Survey, surveyKind } from "./surveys.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The parameters a morphological survey ran under in these tests. */
const PARAMETERS = { maximumDepth: 2, minimumProductivity: 0.1 };

/**
 * Round-trips surveys through a throwaway Postgres migrated by the real
 * migrations, and asserts the kind enum and the natural key.
 */
describe("surveys entities", () => {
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
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query("truncate table surveys cascade");
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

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
