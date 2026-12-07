import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { AstrologySign } from "../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import { ElementService } from "../element/element.service";
import { KabbalahWorldService } from "../kabbalah/modules/kabbalah-world/kabbalah-world.service";

import { BodyRegion } from "./body-region.entities";
import { BodyService } from "./body.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";

const TABLE_NAMES = ["body_regions"];

/** Order, name, ruling sign and emoji of each body region. */
const REGIONS = [
  [1, "Head", "Aries", "\u{1F9E0}"],
  [2, "Neck", "Taurus", "\u{1F992}"],
  [3, "Arms", "Gemini", "\u{1F4AA}"],
  [4, "Chest", "Cancer", "\u{1FAC1}"],
  [5, "Heart", "Leo", "\u{1FAC0}"],
  [6, "Stomach", "Virgo", "\u{1F37D}\u{FE0F}"],
  [7, "Lower Back", "Libra", "\u{1FAD8}"],
  [8, "Genitals", "Scorpio", "\u{1FA72}"],
  [9, "Thighs", "Sagittarius", "\u{1F9B5}"],
  [10, "Knees", "Capricorn", "\u{1F9CE}"],
  [11, "Ankles", "Aquarius", "\u{1F9E6}"],
  [12, "Feet", "Pisces", "\u{1F9B6}"],
] as const;

let database: DatabaseTestingModule;

async function regionId(name: string): Promise<string> {
  const region = await regionNamed(name);

  return region.id;
}

async function regionNamed(name: string): Promise<BodyRegion> {
  return database.repository(BodyRegion).findOneOrFail({
    relations: { sign: true },
    where: { name },
  });
}

/** Seeds the elements, astrology and the body regions, as the seed command does. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(KabbalahWorldService).seed(entityManager);
      await database.module.get(ElementService).seed(entityManager);
      await database.module.get(AstrologyService).seed(entityManager);
      await database.module.get(BodyService).seed(entityManager);
    },
  );
}

/** Every row of the tables this module owns, so two snapshots can be compared. */
async function snapshotTables(columns = "*"): Promise<unknown[][]> {
  return Promise.all(
    TABLE_NAMES.map(async (tableName) => {
      const rows: unknown[] = await database.dataSource.query(
        `SELECT ${columns} FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
      );

      return rows;
    }),
  );
}

describe(BodyService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        AstrologyService,
        BodyService,
        ElementService,
        KabbalahWorldService,
      ],
    });
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("schema", () => {
    it("builds the schema from the migrations alone, leaving nothing for the entities to change", async () => {
      const pending = await database.dataSource.driver
        .createSchemaBuilder()
        .log();

      expect(pending.upQueries.map(({ query }) => query)).toStrictEqual([]);
    });

    it("names the table in plural snake case", () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => TABLE_NAMES.includes(tableName))
        .toSorted();

      expect(tableNames).toStrictEqual(TABLE_NAMES);
    });
  });

  describe("seeding", () => {
    it("holds the 12 body regions", async () => {
      await expect(database.repository(BodyRegion).count()).resolves.toBe(12);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await seedAll();

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs a wrong sign (to the sign no region uses) and a wrong emoji, keeping every row", async () => {
      const before = await snapshotTables("id");
      const ophiuchus = await database
        .repository(AstrologySign)
        .findOneByOrFail({ name: "Ophiuchus" });

      await database
        .repository(BodyRegion)
        .update({ id: await regionId("Head") }, { sign: ophiuchus });
      await database
        .repository(BodyRegion)
        .update({ name: "Head" }, { emoji: "🧸" });
      await seedAll();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(regionNamed("Head")).resolves.toMatchObject({
        emoji: "\u{1F9E0}",
        sign: { name: "Aries" },
      });
    });
  });

  describe("the regions", () => {
    it.each(REGIONS)(
      "puts region %i (%s) under %s with its emoji, rank and slug, a note, and no Latin name or symbol",
      async (rank, name, signName, emoji) => {
        const region = await regionNamed(name);

        expect(region.sign.name).toBe(signName);
        expect(region).toMatchObject({
          emoji,
          rank,
          slug: name.toLowerCase().replaceAll(" ", "-"),
          symbol: null,
        });
        expect(region.note).toMatch(/\S/u);
      },
    );

    it("rules every one of the 12 signs once, Ophiuchus none", async () => {
      const regions = await database
        .repository(BodyRegion)
        .find({ relations: { sign: true } });
      const signNames = regions.map(({ sign }) => sign.name).toSorted();

      expect(signNames).toStrictEqual(
        REGIONS.map((region) => region[2]).toSorted(),
      );
      expect(signNames).not.toContain("Ophiuchus");
    });

    it("corrects the workbook's swap, so Leo is the heart and Virgo the stomach", async () => {
      await expect(regionNamed("Heart")).resolves.toMatchObject({
        rank: 5,
        sign: { name: "Leo" },
      });
      await expect(regionNamed("Stomach")).resolves.toMatchObject({
        rank: 6,
        sign: { name: "Virgo" },
      });
    });
  });

  describe("the constraints", () => {
    it("rejects two regions under one sign", async () => {
      const head = await regionNamed("Head");

      await expect(
        database
          .repository(BodyRegion)
          .update({ id: await regionId("Neck") }, { sign: head.sign }),
      ).rejects.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
    });

    it("refuses to delete a sign a region uses", async () => {
      const head = await regionNamed("Head");

      await expect(
        database.repository(AstrologySign).delete({ id: head.sign.id }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
    });
  });

  describe("rows", () => {
    it("deletes a row, and seeding restores it", async () => {
      const feet = await regionNamed("Feet");

      await database.repository(BodyRegion).delete({ id: feet.id });

      await expect(database.repository(BodyRegion).count()).resolves.toBe(11);

      await seedAll();

      await expect(database.repository(BodyRegion).count()).resolves.toBe(12);
      await expect(regionNamed("Feet")).resolves.toMatchObject({
        sign: { name: "Pisces" },
      });
    });
  });
});
