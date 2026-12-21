import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../../../../../testing/affirmancy-database.fixture";
import { ChakraService } from "../body/modules/chakra/chakra.service";
import { ElementService } from "../element/element.service";
import { SolfeggioService } from "../music/modules/solfeggio/solfeggio.service";

import { KabbalahService } from "./kabbalah.service";
import { KabbalahWorldService } from "./modules/kabbalah-world/kabbalah-world.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

let database: DatabaseTestingModule;

/** The number of Sefirot, which is zero once a failed seed has rolled back. */
async function countRows(): Promise<unknown> {
  return database.dataSource.query(
    'SELECT count(*) AS total FROM "affirmancy"."sefirahs"',
  );
}

describe("seeding order", () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        ChakraService,
        ElementService,
        KabbalahService,
        KabbalahWorldService,
        SolfeggioService,
      ],
    });
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("fails naming the chakra when the kabbalah tables are seeded before the chakras, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(KabbalahService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Crown Chakra (Sahasrara).");

    await expect(countRows()).resolves.toStrictEqual([{ total: "0" }]);
  });

  it("fails naming the planet when the kabbalah tables are seeded before astrology, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(KabbalahWorldService).seed(entityManager);
        await database.module.get(ElementService).seed(entityManager);
        await database.module.get(SolfeggioService).seed(entityManager);
        await database.module.get(ChakraService).seed(entityManager);
        await database.module.get(KabbalahService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Mercury.");

    await expect(countRows()).resolves.toStrictEqual([{ total: "0" }]);
  });
});
