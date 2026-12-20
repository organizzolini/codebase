import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  findSubjectNamed,
  startAffirmancyDatabase,
} from "../../../../../../../../../testing/affirmancy-database.fixture";

import { Solfeggio } from "./solfeggio.entities";
import { SolfeggioService } from "./solfeggio.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const CHECK_VIOLATION_CODE = "23514";

const TABLE_NAME = "solfeggios";

/** Tone, pitch, interval, ratio numerator and denominator, mode and function. */
const SOLFEGGIOS = [
  ["Do", "C", "Unison", 1, 1, "Ionian", "Tonic"],
  ["Re", "D", "Major 2nd", 9, 8, "Dorian", "Supertonic"],
  ["Mi", "E", "Major 3rd", 5, 4, "Phrygian", "Mediant"],
  ["Fa", "F", "Perfect 4th", 4, 3, "Lydian", "Subdominant"],
  ["Sol", "G", "Perfect 5th", 3, 2, "Mixolydian", "Dominant"],
  ["La", "A", "Major 6th", 5, 3, "Aeolian", "Submediant"],
  ["Ti", "B", "Major 7th", 15, 8, "Locrian", "Leading tone"],
] as const;

let database: DatabaseTestingModule;

/** The ids of the rows a statement of the form `SELECT id ...` selects. */
async function idOf(table: string, name: string): Promise<string> {
  const rows: { id: string }[] = await database.dataSource.query(
    `SELECT id FROM "${SCHEMA_NAME}"."${table}" WHERE name = '${name}'`,
  );

  return rows[0]?.id ?? "";
}

/** Runs the seed as the CLI does. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(SolfeggioService).seed(entityManager);
    },
  );
}

/** Every row of the table, so two snapshots can be compared. */
async function snapshotTable(columns = "*"): Promise<unknown[]> {
  return database.dataSource.query(
    `SELECT ${columns} FROM "${SCHEMA_NAME}"."${TABLE_NAME}" ORDER BY id`,
  );
}

describe(SolfeggioService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [SolfeggioService],
    });
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("seeding", () => {
    it("names the table in plural snake case and holds every tone", async () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => tableName === TABLE_NAME);

      expect(tableNames).toStrictEqual([TABLE_NAME]);
      await expect(database.repository(Solfeggio).count()).resolves.toBe(7);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTable();

      await seedAll();

      await expect(snapshotTable()).resolves.toStrictEqual(before);
    });

    it("repairs drift in a tone's columns, keeping every row", async () => {
      const before = await snapshotTable("id");

      await database
        .repository(Solfeggio)
        .update(
          { id: await idOf(TABLE_NAME, "Sol") },
          { pitch: "X", ratioNumerator: 7 },
        );
      await seedAll();

      await expect(snapshotTable("id")).resolves.toStrictEqual(before);
      await expect(
        database.repository(Solfeggio).findOneByOrFail({ name: "Sol" }),
      ).resolves.toMatchObject({ pitch: "G", ratioNumerator: 3 });
    });
  });

  describe("the Solfeggio tones", () => {
    it.each(SOLFEGGIOS)(
      "gives %s the pitch %s, interval %s, ratio %s/%s, mode %s and function %s",
      async (
        name,
        pitch,
        interval,
        numerator,
        denominator,
        mode,
        tonalFunction,
      ) => {
        const tone = await database
          .repository(Solfeggio)
          .findOneByOrFail({ name });

        expect([
          tone.pitch,
          tone.intervalName,
          tone.ratioNumerator,
          tone.ratioDenominator,
          tone.modeName,
          tone.tonalFunction,
        ]).toStrictEqual([
          pitch,
          interval,
          numerator,
          denominator,
          mode,
          tonalFunction,
        ]);
      },
    );

    it("keeps the tone emoji and the interval emoji", async () => {
      await expect(
        findSubjectNamed(database, "solfeggio", "Do"),
      ).resolves.toMatchObject({
        emoji: "🤛",
      });
      await expect(
        database.repository(Solfeggio).findOneByOrFail({ name: "Do" }),
      ).resolves.toMatchObject({ intervalEmoji: "🪞" });
      await expect(
        database.repository(Solfeggio).findOneByOrFail({ name: "Ti" }),
      ).resolves.toMatchObject({ intervalEmoji: "⚡" });
    });

    it("rejects a ratio with a zero part", async () => {
      await expect(
        database
          .repository(Solfeggio)
          .update(
            { id: await idOf("solfeggios", "Re") },
            { ratioDenominator: 0 },
          ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });
  });
});
