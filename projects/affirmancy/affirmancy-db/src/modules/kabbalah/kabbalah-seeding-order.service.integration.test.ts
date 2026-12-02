import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { ElementService } from "../element/element.service";
import { SubjectService } from "../subject/subject.service";

import { KabbalahService } from "./kabbalah.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

let database: DatabaseTestingModule;

/** The number of subject categories, which is zero once a failed seed has rolled back. */
async function countCategories(): Promise<unknown> {
  return database.dataSource.query(
    'SELECT count(*) AS total FROM "affirmancy"."subject_categories"',
  );
}

describe("seeding order", () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [AstrologyService, ElementService, KabbalahService],
    });
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("fails naming the color when the kabbalah tables are seeded before the elements, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(SubjectService).seed(entityManager);
        await database.module.get(KabbalahService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Red.");

    await expect(countCategories()).resolves.toStrictEqual([{ total: "0" }]);
  });

  it("fails naming the planet when the kabbalah tables are seeded before astrology, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(SubjectService).seed(entityManager);
        await database.module.get(ElementService).seed(entityManager);
        await database.module.get(KabbalahService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Mercury.");

    await expect(countCategories()).resolves.toStrictEqual([{ total: "0" }]);
  });
});
