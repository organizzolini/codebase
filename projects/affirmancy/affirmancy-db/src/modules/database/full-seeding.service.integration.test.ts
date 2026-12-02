import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { BodyService } from "../body/body.service";
import { CardService } from "../card/card.service";
import { ChristianityService } from "../christianity/christianity.service";
import { ElementService } from "../element/element.service";
import { GrammarService } from "../grammar/grammar.service";
import { HandService } from "../hand/hand.service";
import { KabbalahService } from "../kabbalah/kabbalah.service";
import { SubjectService } from "../subject/subject.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

let database: DatabaseTestingModule;

/** The number of subject categories, which is zero once a failed seed has rolled back. */
async function countCategories(): Promise<unknown> {
  return database.dataSource.query(
    `SELECT count(*) AS total FROM "${SCHEMA_NAME}"."subject_categories"`,
  );
}

/** Seeds every module in the documented order, in one transaction, as the seed command does. */
async function seedEveryModule(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(SubjectService).seed(entityManager);
      await database.module.get(ElementService).seed(entityManager);
      await database.module.get(AstrologyService).seed(entityManager);
      await database.module.get(KabbalahService).seed(entityManager);
      await database.module.get(CardService).seed(entityManager);
      await database.module.get(BodyService).seed(entityManager);
      await database.module.get(HandService).seed(entityManager);
      await database.module.get(ChristianityService).seed(entityManager);
      await database.module.get(GrammarService).seed(entityManager);
    },
  );
}

/** The tables the pipeline writes; the seed never does, so they stay empty. */
const PIPELINE_TABLE_NAMES = [
  "affirmation_validations",
  "affirmations",
  "generation_runs",
  "language_model_calls",
  "models",
  "run_documents",
  "run_sources",
];

/** Every row of every table, so two snapshots can be compared. */
async function snapshotEveryTable(): Promise<Record<string, unknown[]>> {
  const snapshot: Record<string, unknown[]> = {};

  for (const { tableName } of database.dataSource.entityMetadatas) {
    snapshot[tableName] = await database.dataSource.query(
      `SELECT * FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
    );
  }

  return snapshot;
}

describe("seeding every module", () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        AstrologyService,
        BodyService,
        CardService,
        ChristianityService,
        ElementService,
        GrammarService,
        HandService,
        KabbalahService,
      ],
    });
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("fails naming the sign when the body regions are seeded before astrology, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(SubjectService).seed(entityManager);
        await database.module.get(BodyService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Aries.");

    await expect(countCategories()).resolves.toStrictEqual([{ total: "0" }]);
  });

  it("fails naming the planet when the hand is seeded before astrology, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(SubjectService).seed(entityManager);
        await database.module.get(HandService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Venus.");

    await expect(countCategories()).resolves.toStrictEqual([{ total: "0" }]);
  });

  it("seeds Christianity on its own, with nothing but the categories", async () => {
    await database.dataSource.transaction(async (entityManager) => {
      await database.module.get(SubjectService).seed(entityManager);
      await database.module.get(ChristianityService).seed(entityManager);
    });

    const choirs: unknown = await database.dataSource.query(
      `SELECT count(*) AS total FROM "${SCHEMA_NAME}"."angelic_choirs"`,
    );

    expect(choirs).toStrictEqual([{ total: "9" }]);
  });

  it(
    "seeds every module in the documented order, twice, and the second run changes nothing",
    async () => {
      await seedEveryModule();

      const before = await snapshotEveryTable();

      await seedEveryModule();

      await expect(snapshotEveryTable()).resolves.toStrictEqual(before);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "leaves every subject category with its subjects, and every typed table filled",
    async () => {
      const emptyTables: string[] = [];

      for (const [tableName, rows] of Object.entries(
        await snapshotEveryTable(),
      )) {
        if (rows.length === 0 && !PIPELINE_TABLE_NAMES.includes(tableName)) {
          emptyTables.push(tableName);
        }
      }

      expect(emptyTables).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "leaves the pipeline tables empty, since only a run writes them",
    async () => {
      const snapshot = await snapshotEveryTable();

      for (const tableName of PIPELINE_TABLE_NAMES) {
        expect(snapshot[tableName]).toStrictEqual([]);
      }
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it("has every seeding service expose a public seed entry point", () => {
    for (const service of [
      AstrologyService,
      BodyService,
      CardService,
      ChristianityService,
      ElementService,
      GrammarService,
      HandService,
      KabbalahService,
      SubjectService,
    ]) {
      expect(service.prototype).toHaveProperty("seed", expect.any(Function));
    }
  });
});
