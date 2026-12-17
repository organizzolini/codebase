import { In } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AstrologyPlanet } from "../../src/modules/subject/modules/subject/modules/astrology/modules/astrology-planet/astrology-planet.entities";
import { AstrologySign } from "../../src/modules/subject/modules/subject/modules/astrology/modules/astrology-sign/astrology-sign.entities";
import { Color } from "../../src/modules/subject/modules/subject/modules/element/modules/color/color.entities";
import { Metal } from "../../src/modules/subject/modules/subject/modules/element/modules/metal/metal.entities";
import { SubjectService } from "../../src/modules/subject/subject.service";
import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../affirmancy-database.fixture";

import type { SubjectSeed } from "../../src/modules/subject/subject.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";

/** A sign emoji carries U+FE0F, its symbol U+FE0E; both survive. */
const ARIES_EMOJI = "♈️";
const ARIES_SYMBOL = "♈︎";
const TAURUS_EMOJI = "♉️";

const TEST_SUBJECTS: readonly SubjectSeed[] = [
  {
    emoji: ARIES_EMOJI,
    name: "Aries",
    note: "Brave, direct",
    rank: 0,
    slug: "aries",
    symbol: ARIES_SYMBOL,
  },
  { emoji: TAURUS_EMOJI, name: "Taurus", rank: 1, slug: "taurus" },
];

let database: DatabaseTestingModule;
let subjectService: SubjectService;

/** Runs `seed` as the CLI does, in one transaction. */
async function inTransaction<Result>(
  seed: (
    entityManager: Parameters<SubjectService["seedSubjects"]>[0],
  ) => Promise<Result>,
): Promise<Result> {
  return database.dataSource.transaction(seed);
}

/** Seeds `seeds` as astrology planets, which have no column of their own. */
async function seedPlanets(seeds: readonly SubjectSeed[]): Promise<void> {
  await inTransaction(async (entityManager) =>
    subjectService.seedSubjects(
      entityManager,
      { entity: AstrologyPlanet },
      seeds,
    ),
  );
}

/** Every row of the astrology signs table, so two snapshots can be compared. */
async function snapshotSigns(): Promise<unknown[]> {
  return database.dataSource.query(
    `SELECT * FROM "${SCHEMA_NAME}"."astrology_signs" ORDER BY id`,
  );
}

describe(SubjectService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase();
    subjectService = database.module.get(SubjectService);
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

    it("holds no subjects table, since every kind of subject is its own table", () => {
      const tableNames = database.dataSource.entityMetadatas.map(
        ({ tableName }) => tableName,
      );

      expect(tableNames).not.toContain("subjects");
      expect(tableNames).not.toContain("subject_categories");
      expect(tableNames).toContain("astrology_signs");
    });
  });

  describe("subjects", () => {
    it("seeds subjects, returning them by name", async () => {
      const rows = await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          { entity: AstrologySign },
          TEST_SUBJECTS,
        ),
      );

      expect([...rows.keys()]).toStrictEqual(["Aries", "Taurus"]);
      await expect(database.repository(AstrologySign).count()).resolves.toBe(2);
    });

    it("round-trips an emoji and a symbol with their variation selectors", async () => {
      const aries = await database
        .repository(AstrologySign)
        .findOneByOrFail({ slug: "aries" });

      expect(aries.emoji).toBe(ARIES_EMOJI);
      expect(aries.symbol).toBe(ARIES_SYMBOL);
      expect(aries.emoji).toHaveLength(2);
      expect(aries.symbol?.codePointAt(1)).toBe(0xfe_0e);
      expect(aries).toMatchObject({
        note: "Brave, direct",
        rank: 0,
      });
    });

    it("stores the shared columns as null when the seed leaves them out", async () => {
      await expect(
        database.repository(AstrologySign).findOneByOrFail({ slug: "taurus" }),
      ).resolves.toMatchObject({
        emoji: TAURUS_EMOJI,
        note: null,
        symbol: null,
      });
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotSigns();

      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          { entity: AstrologySign },
          TEST_SUBJECTS,
        ),
      );

      await expect(snapshotSigns()).resolves.toStrictEqual(before);
    });

    it("repairs a changed note, a changed emoji and a changed rank", async () => {
      await database
        .repository(AstrologySign)
        .update({ slug: "taurus" }, { emoji: "🐃", note: "Wrong", rank: 9 });
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          { entity: AstrologySign },
          TEST_SUBJECTS,
        ),
      );

      await expect(
        database.repository(AstrologySign).findOneByOrFail({ slug: "taurus" }),
      ).resolves.toMatchObject({ emoji: TAURUS_EMOJI, note: null, rank: 1 });
    });

    it("clears a field the seed no longer states", async () => {
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(entityManager, { entity: AstrologySign }, [
          { emoji: ARIES_EMOJI, name: "Aries", rank: 0, slug: "aries" },
        ]),
      );

      await expect(
        database.repository(AstrologySign).findOneByOrFail({ slug: "aries" }),
      ).resolves.toMatchObject({ note: null, symbol: null });

      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          { entity: AstrologySign },
          TEST_SUBJECTS,
        ),
      );
    });

    it("reads the subjects of one table by name, so a later seed can link to them", async () => {
      const signs = await inTransaction(async (entityManager) =>
        subjectService.loadSubjects(entityManager, AstrologySign),
      );

      expect([...signs.keys()].toSorted()).toStrictEqual(["Aries", "Taurus"]);
    });
  });

  describe("uniqueness within a table", () => {
    it("rejects a repeated slug", async () => {
      await seedPlanets([{ emoji: "☀️", name: "Sun", rank: 0, slug: "sun" }]);

      await expect(
        database
          .repository(AstrologyPlanet)
          .insert({ emoji: "🌞", name: "Other Sun", rank: 5, slug: "sun" }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("rejects a repeated rank", async () => {
      await expect(
        database
          .repository(AstrologyPlanet)
          .insert({ emoji: "🪐", name: "Another", rank: 0, slug: "another" }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("rejects a repeated emoji", async () => {
      await expect(
        database
          .repository(AstrologyPlanet)
          .insert({ emoji: "☀️", name: "Twin", rank: 7, slug: "twin" }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("rejects a repeated name", async () => {
      await expect(
        database
          .repository(AstrologyPlanet)
          .insert({ emoji: "🌠", name: "Sun", rank: 6, slug: "another-sun" }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("lets one transaction swap two ranks and two emoji, checking them at commit", async () => {
      await seedPlanets([
        { emoji: "☀️", name: "Sun", rank: 0, slug: "sun" },
        { emoji: "🌙", name: "Moon", rank: 1, slug: "moon" },
      ]);
      await seedPlanets([
        { emoji: "☀️", name: "Moon", rank: 0, slug: "moon" },
        { emoji: "🌙", name: "Sun", rank: 1, slug: "sun" },
      ]);

      const planets = await database
        .repository(AstrologyPlanet)
        .find({ order: { rank: "ASC" } });

      expect(planets.map(({ emoji, slug }) => [slug, emoji])).toStrictEqual([
        ["moon", "☀️"],
        ["sun", "🌙"],
      ]);
    });

    it("lets a reseed shift a block of subjects to make room for a new one", async () => {
      const seedBlock = async (
        seeds: readonly SubjectSeed[],
      ): Promise<void> => {
        await inTransaction(async (entityManager) =>
          subjectService.seedSubjects(entityManager, { entity: Metal }, seeds),
        );
      };

      await seedBlock([
        { emoji: "🅰️", name: "Alpha", rank: 0, slug: "alpha" },
        { emoji: "🅱️", name: "Beta", rank: 1, slug: "beta" },
        { emoji: "🇬", name: "Gamma", rank: 2, slug: "gamma" },
      ]);
      await seedBlock([
        { emoji: "✨", name: "Nova", rank: 0, slug: "nova" },
        { emoji: "🅰️", name: "Alpha", rank: 1, slug: "alpha" },
        { emoji: "🅱️", name: "Beta", rank: 2, slug: "beta" },
        { emoji: "🇬", name: "Gamma", rank: 3, slug: "gamma" },
      ]);

      const metals = await database
        .repository(Metal)
        .find({ order: { rank: "ASC" } });

      expect(metals.map(({ rank, slug }) => [slug, rank])).toStrictEqual([
        ["nova", 0],
        ["alpha", 1],
        ["beta", 2],
        ["gamma", 3],
      ]);
    });

    it("refuses two seeds that share a name before writing anything", async () => {
      const before = await database.repository(AstrologyPlanet).find();

      await expect(
        seedPlanets([
          { emoji: "☀️", name: "Sun", rank: 0, slug: "sun" },
          { emoji: "🌞", name: "Sun", rank: 1, slug: "star" },
        ]),
      ).rejects.toThrow("The AstrologyPlanet seeds repeat the name: Sun.");
      await expect(
        database.repository(AstrologyPlanet).find(),
      ).resolves.toStrictEqual(before);
    });

    it("refuses two seeds that share a slug", async () => {
      await expect(
        seedPlanets([
          { emoji: "☀️", name: "Sun", rank: 0, slug: "sun" },
          { emoji: "⭐", name: "Star", rank: 1, slug: "sun" },
        ]),
      ).rejects.toThrow("The AstrologyPlanet seeds repeat the slug: sun.");
    });

    it("derives a seed's slug from its name unless the seed states one", async () => {
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(entityManager, { entity: Color }, [
          { emoji: "🌊", name: "Sea Green", rank: 20 },
          { emoji: "👑", name: "Kether (Crown)", rank: 21, slug: "kether" },
        ]),
      );

      const colors = await database.repository(Color).find({
        order: { rank: "ASC" },
        where: { rank: In([20, 21]) },
      });

      expect(colors.map(({ slug }) => slug)).toStrictEqual([
        "sea-green",
        "kether",
      ]);
    });

    it("allows the same slug, rank and emoji in another table", async () => {
      await expect(
        database
          .repository(Color)
          .insert({ emoji: "☀️", name: "Sun", rank: 0, slug: "sun" }),
      ).resolves.toBeDefined();
    });
  });
});
