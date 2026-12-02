import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";

import { SubjectCategory } from "./subject-category.entity";
import { SUBJECT_CATEGORY_SEEDS } from "./subject.constants";
import { Subject } from "./subject.entity";
import { SubjectService } from "./subject.service";

import type { SubjectSeed } from "./subject.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";

/** A sign emoji carries U+FE0F and its text symbol U+FE0E; both must survive. */
const ARIES_EMOJI = "♈️";
const ARIES_SYMBOL = "♈︎";

const TEST_CATEGORY_SLUG = "astrology-sign";

const TEST_SUBJECTS: readonly SubjectSeed[] = [
  {
    emoji: ARIES_EMOJI,
    link: "https://labyrinthos.co/blogs/the-zodiac-sign-aries",
    meaning: "Brave, direct",
    name: "Aries",
    order: 0,
    slug: "aries",
    symbol: ARIES_SYMBOL,
  },
  { name: "Taurus", order: 1, slug: "taurus" },
];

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
    ["subject_categories", "subjects"].map(async (tableName) =>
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
        [...SUBJECT_CATEGORY_SEEDS].toSorted((left, right) =>
          left.slug.localeCompare(right.slug),
        ),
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
        order: 0,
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

    it("repairs a changed meaning and a changed order", async () => {
      await database
        .repository(Subject)
        .update({ slug: "taurus" }, { meaning: "Wrong", order: 9 });
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(
          entityManager,
          TEST_CATEGORY_SLUG,
          TEST_SUBJECTS,
        ),
      );

      await expect(
        database.repository(Subject).findOneByOrFail({ slug: "taurus" }),
      ).resolves.toMatchObject({ meaning: null, order: 1 });
    });

    it("clears a field the seed no longer states", async () => {
      await inTransaction(async (entityManager) =>
        subjectService.seedSubjects(entityManager, TEST_CATEGORY_SLUG, [
          { name: "Aries", order: 0, slug: "aries" },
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
          { name: "Sun", order: 0, slug: "sun" },
        ]),
      );

      await expect(
        database.repository(Subject).insert({
          category: { id: await subjectCategoryId("astrology-planet") },
          name: "Other Sun",
          order: 5,
          slug: "sun",
        }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("rejects a repeated order", async () => {
      await expect(
        database.repository(Subject).insert({
          category: { id: await subjectCategoryId("astrology-planet") },
          name: "Another",
          order: 0,
          slug: "another",
        }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("allows the same slug and order in another category", async () => {
      await expect(
        database.repository(Subject).insert({
          category: { id: await subjectCategoryId("weekday") },
          name: "Sun",
          order: 0,
          slug: "sun",
        }),
      ).resolves.toBeDefined();
    });
  });
});

async function subjectCategoryId(slug: string): Promise<string> {
  const category = await database
    .repository(SubjectCategory)
    .findOneByOrFail({ slug });

  return category.id;
}
