import { In } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import { slugify } from "../database/modules/name-format/database.utilities";

import { SubjectCategory } from "./modules/subject-category/subject-category.entity";
import { SubjectDetail } from "./modules/subject-detail/subject-detail.entity";
import { Subject } from "./modules/subject/subject.entity";
import { SUBJECT_CATEGORY_SEEDS } from "./subject.constants";
import { SubjectService } from "./subject.service";

import type { SubjectSeed } from "./subject.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";

/** A sign emoji carries U+FE0F, its symbol U+FE0E; both survive. */
const ARIES_EMOJI = "♈️";
const ARIES_SYMBOL = "♈︎";

const TEST_CATEGORY_SLUG = "astrology-sign";

const TEST_SUBJECTS: readonly SubjectSeed[] = [
  {
    emoji: ARIES_EMOJI,
    link: "https://labyrinthos.co/blogs/the-zodiac-sign-aries",
    meaning: "Brave, direct",
    name: "Aries",
    rank: 0,
    slug: "aries",
    symbol: ARIES_SYMBOL,
  },
  { name: "Taurus", rank: 1, slug: "taurus" },
];

/** A typed table no category claims, so the registry check has something to refuse. */
class UnregisteredDetail extends SubjectDetail {}

let database: DatabaseTestingModule;
let subjectService: SubjectService;

/** Runs `seed` as the CLI does, in one transaction. */
async function inTransaction<Result>(
  seed: (
    entityManager: Parameters<SubjectService["seed"]>[0],
  ) => Promise<Result>,
): Promise<Result> {
  return database.dataSource.transaction(seed);
}

/** Every row of the category and subject tables, so two snapshots can be compared. */
async function snapshotTables(): Promise<unknown[]> {
  return Promise.all(
    ["subject_categories", "subjects"].map(
      async (tableName): Promise<unknown[]> =>
        database.dataSource.query(
          `SELECT * FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
        ),
    ),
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

    it("names the tables in plural snake case", () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => tableName.startsWith("subject"))
        .toSorted();

      expect(tableNames).toStrictEqual(["subject_categories", "subjects"]);
    });
  });

  describe("categories", () => {
    it("seeds every category", async () => {
      await inTransaction(async (entityManager) =>
        subjectService.seed(entityManager),
      );

      const rows = await database.repository(SubjectCategory).find();

      expect(rows).toHaveLength(SUBJECT_CATEGORY_SEEDS.length);
      expect(
        rows
          .map(({ name, slug }) => ({ name, slug }))
          .toSorted((left, right) => left.slug.localeCompare(right.slug)),
      ).toStrictEqual(
        SUBJECT_CATEGORY_SEEDS.map(({ name, slug }) => ({
          name,
          slug: slug ?? slugify(name),
        })).toSorted((left, right) => left.slug.localeCompare(right.slug)),
      );
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await inTransaction(async (entityManager) =>
        subjectService.seed(entityManager),
      );

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs a changed name", async () => {
      await database
        .repository(SubjectCategory)
        .update({ slug: "tarot-card" }, { name: "Wrong" });
      await inTransaction(async (entityManager) =>
        subjectService.seed(entityManager),
      );

      await expect(
        database.repository(SubjectCategory).findOneByOrFail({
          slug: "tarot-card",
        }),
      ).resolves.toMatchObject({ name: "Tarot Card" });
    });
  });

  describe("subjects", () => {
    it("seeds subjects, returning them by name", async () => {
      const rows = await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          TEST_CATEGORY_SLUG,
          TEST_SUBJECTS,
        ),
      );

      expect([...rows.keys()]).toStrictEqual(["Aries", "Taurus"]);
      await expect(database.repository(Subject).count()).resolves.toBe(2);
    });

    it("round-trips an emoji and a symbol with their variation selectors", async () => {
      const aries = await database
        .repository(Subject)
        .findOneByOrFail({ slug: "aries" });

      expect(aries.emoji).toBe(ARIES_EMOJI);
      expect(aries.symbol).toBe(ARIES_SYMBOL);
      expect(aries.emoji).toHaveLength(2);
      expect(aries.symbol?.codePointAt(1)).toBe(0xfe_0e);
      expect(aries).toMatchObject({
        link: "https://labyrinthos.co/blogs/the-zodiac-sign-aries",
        meaning: "Brave, direct",
        rank: 0,
      });
    });

    it("stores the shared columns as null when the seed leaves them out", async () => {
      await expect(
        database.repository(Subject).findOneByOrFail({ slug: "taurus" }),
      ).resolves.toMatchObject({
        emoji: null,
        link: null,
        meaning: null,
        symbol: null,
      });
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          TEST_CATEGORY_SLUG,
          TEST_SUBJECTS,
        ),
      );

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs a changed meaning and a changed rank", async () => {
      await database
        .repository(Subject)
        .update({ slug: "taurus" }, { meaning: "Wrong", rank: 9 });
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          TEST_CATEGORY_SLUG,
          TEST_SUBJECTS,
        ),
      );

      await expect(
        database.repository(Subject).findOneByOrFail({ slug: "taurus" }),
      ).resolves.toMatchObject({ meaning: null, rank: 1 });
    });

    it("clears a field the seed no longer states", async () => {
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(entityManager, TEST_CATEGORY_SLUG, [
          { name: "Aries", rank: 0, slug: "aries" },
        ]),
      );

      await expect(
        database.repository(Subject).findOneByOrFail({ slug: "aries" }),
      ).resolves.toMatchObject({ emoji: null, symbol: null });

      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          TEST_CATEGORY_SLUG,
          TEST_SUBJECTS,
        ),
      );
    });

    it("names a category that was never seeded", async () => {
      await expect(
        inTransaction(async (entityManager) =>
          subjectService.seedSubjects(entityManager, "no-such-category", []),
        ),
      ).rejects.toThrow(
        "The subject category no-such-category does not exist.",
      );
    });
  });

  describe("uniqueness within a category", () => {
    it("rejects a repeated slug", async () => {
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(entityManager, "astrology-planet", [
          { name: "Sun", rank: 0, slug: "sun" },
        ]),
      );

      await expect(
        database.repository(Subject).insert({
          category: { id: await subjectCategoryId("astrology-planet") },
          name: "Other Sun",
          rank: 5,
          slug: "sun",
        }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("rejects a repeated rank", async () => {
      await expect(
        database.repository(Subject).insert({
          category: { id: await subjectCategoryId("astrology-planet") },
          name: "Another",
          rank: 0,
          slug: "another",
        }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("rejects a repeated name", async () => {
      await expect(
        database.repository(Subject).insert({
          category: { id: await subjectCategoryId("astrology-planet") },
          name: "Sun",
          rank: 6,
          slug: "another-sun",
        }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("lets one transaction swap two orders, checking them at commit", async () => {
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(entityManager, "astrology-planet", [
          { name: "Sun", rank: 0, slug: "sun" },
          { name: "Moon", rank: 1, slug: "moon" },
        ]),
      );
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(entityManager, "astrology-planet", [
          { name: "Moon", rank: 0, slug: "moon" },
          { name: "Sun", rank: 1, slug: "sun" },
        ]),
      );

      const planets = await database.repository(Subject).find({
        order: { rank: "ASC" },
        where: { category: { slug: "astrology-planet" } },
      });

      expect(planets.map(({ slug }) => slug)).toStrictEqual(["moon", "sun"]);
    });

    it("lets a reseed shift a block of subjects to make room for a new one", async () => {
      const seedBlock = async (
        seeds: readonly SubjectSeed[],
      ): Promise<void> => {
        await inTransaction(async (entityManager) =>
          subjectService.seedSubjects(entityManager, "sin", seeds),
        );
      };

      await seedBlock([
        { name: "Alpha", rank: 0, slug: "alpha" },
        { name: "Beta", rank: 1, slug: "beta" },
        { name: "Gamma", rank: 2, slug: "gamma" },
      ]);
      await seedBlock([
        { name: "Nova", rank: 0, slug: "nova" },
        { name: "Alpha", rank: 1, slug: "alpha" },
        { name: "Beta", rank: 2, slug: "beta" },
        { name: "Gamma", rank: 3, slug: "gamma" },
      ]);

      const sins = await database.repository(Subject).find({
        order: { rank: "ASC" },
        where: { category: { slug: "sin" } },
      });

      expect(sins.map(({ rank, slug }) => [slug, rank])).toStrictEqual([
        ["nova", 0],
        ["alpha", 1],
        ["beta", 2],
        ["gamma", 3],
      ]);
    });

    it("refuses two seeds that share a name before writing anything", async () => {
      const before = await snapshotTables();

      await expect(
        inTransaction(async (entityManager) =>
          subjectService.seedSubjects(entityManager, "astrology-planet", [
            { name: "Sun", rank: 0, slug: "sun" },
            { name: "Sun", rank: 1, slug: "star" },
          ]),
        ),
      ).rejects.toThrow("The astrology-planet seeds repeat the name: Sun.");
      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("refuses two seeds that share a slug", async () => {
      await expect(
        inTransaction(async (entityManager) =>
          subjectService.seedSubjects(entityManager, "astrology-planet", [
            { name: "Sun", rank: 0, slug: "sun" },
            { name: "Star", rank: 1, slug: "sun" },
          ]),
        ),
      ).rejects.toThrow("The astrology-planet seeds repeat the slug: sun.");
    });

    it("derives a seed's slug from its name unless the seed states one", async () => {
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(entityManager, "color", [
          { name: "Sea Green", rank: 20 },
          { name: "Kether (Crown)", rank: 21, slug: "kether" },
        ]),
      );

      const colors = await database.repository(Subject).find({
        order: { rank: "ASC" },
        where: { category: { slug: "color" }, rank: In([20, 21]) },
      });

      expect(colors.map(({ slug }) => slug)).toStrictEqual([
        "sea-green",
        "kether",
      ]);
    });

    it("allows the same slug and rank in another category", async () => {
      await expect(
        database.repository(Subject).insert({
          category: { id: await subjectCategoryId("weekday") },
          name: "Sun",
          rank: 0,
          slug: "sun",
        }),
      ).resolves.toBeDefined();
    });
  });

  describe("detail category", () => {
    it("refuses a typed row for a subject of another category", async () => {
      const sun = await database
        .repository(Subject)
        .findOneByOrFail({ slug: "sun" });

      await expect(
        inTransaction(async (entityManager) =>
          subjectService.seedDetail(entityManager, {
            entity: AstrologySign,
            subject: sun,
          }),
        ),
      ).rejects.toThrow(
        "The subject Sun belongs to the category astrology-planet, but AstrologySign holds astrology-sign subjects.",
      );
    });

    it("refuses an entity that is registered to no category", async () => {
      const sun = await database
        .repository(Subject)
        .findOneByOrFail({ slug: "sun" });

      await expect(
        inTransaction(async (entityManager) =>
          subjectService.seedDetail(entityManager, {
            entity: UnregisteredDetail,
            subject: sun,
          }),
        ),
      ).rejects.toThrow(
        "The entity UnregisteredDetail is not registered to a subject category.",
      );
    });
  });
});

async function subjectCategoryId(slug: string): Promise<string> {
  const category = await database
    .repository(SubjectCategory)
    .findOneByOrFail({ slug });

  return category.id;
}
