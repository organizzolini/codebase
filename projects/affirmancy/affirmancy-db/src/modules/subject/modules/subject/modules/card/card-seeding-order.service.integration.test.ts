import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../../../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { ElementService } from "../element/element.service";
import { KabbalahWorldService } from "../kabbalah/modules/kabbalah-world/kabbalah-world.service";

import { CardService } from "./card.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

let database: DatabaseTestingModule;

/** The number of elements, which is zero once a failed seed has rolled back. */
async function countRows(): Promise<unknown> {
  return database.dataSource.query(
    'SELECT count(*) AS total FROM "affirmancy"."elements"',
  );
}

describe("seeding order", () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        AstrologyService,
        CardService,
        ElementService,
        KabbalahWorldService,
      ],
    });
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("fails naming the element when the cards are seeded before the elements, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(CardService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Fire.");

    await expect(countRows()).resolves.toStrictEqual([{ total: "0" }]);
  });

  it("fails naming the Sefirah when the cards are seeded before the kabbalah tables, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(KabbalahWorldService).seed(entityManager);
        await database.module.get(ElementService).seed(entityManager);
        await database.module.get(AstrologyService).seed(entityManager);
        await database.module.get(CardService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Kether (Crown).");

    await expect(countRows()).resolves.toStrictEqual([{ total: "0" }]);
  });
});
