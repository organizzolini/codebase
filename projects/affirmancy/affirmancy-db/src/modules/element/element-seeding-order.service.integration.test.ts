import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { SubjectService } from "../subject/subject.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

let database: DatabaseTestingModule;

describe("seeding order", () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [AstrologyService],
    });
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("fails naming the metal when astrology is seeded before the elements, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(SubjectService).seed(entityManager);
        await database.module.get(AstrologyService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Gold.");

    const rows: unknown = await database.dataSource.query(
      'SELECT count(*) AS total FROM "affirmancy"."subject_categories"',
    );

    expect(rows).toStrictEqual([{ total: "0" }]);
  });
});
