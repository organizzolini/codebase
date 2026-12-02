import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { Subject } from "../subject/modules/subject/subject.entity";
import { SubjectService } from "../subject/subject.service";

import { ChristianityService } from "./christianity.service";
import { AngelicChoir } from "./modules/angelic-choir/angelic-choir.entity";
import { ChoirSphere } from "./modules/choir-sphere/choir-sphere.entity";
import { Sin } from "./modules/sin/sin.entity";
import { Virtue } from "./modules/virtue/virtue.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";

const TABLE_NAMES = [
  "angelic_choirs",
  "choir_spheres",
  "sins",
  "subjects",
  "virtues",
];

/** Each sin with its emoji, Latin, and the virtue opposing it. */
const PAIRS = [
  ["Pride", "\u{1F624}", "Superbia", "Humility", "\u{1F64F}", "Humilitas"],
  ["Envy", "\u{1F440}", "Invidia", "Kindness", "\u{1F49D}", "Humanitas"],
  ["Wrath", "\u{1F4A2}", "Ira", "Patience", "\u{1F9D8}", "Patientia"],
  ["Sloth", "\u{1F9A5}", "Acedia", "Diligence", "\u{1F4AA}", "Diligentia"],
  ["Greed", "\u{1F4B0}", "Avaritia", "Charity", "\u{1F932}", "Caritas"],
  [
    "Gluttony",
    "\u{1F356}",
    "Gula",
    "Temperance",
    "\u{2696}\u{FE0F}",
    "Temperantia",
  ],
  ["Lust", "\u{1F48B}", "Luxuria", "Chastity", "\u{1F54A}\u{FE0F}", "Castitas"],
] as const;

const CHOIRS = [
  [9, "Seraphim", "Seraphini", "First", "\u{1FABD}"],
  [8, "Cherubim", "Cherubini", "First", "\u{1F47C}"],
  [7, "Ophanim (Thrones)", "Throni", "First", "\u{1F6DE}"],
  [6, "Dominions", "Dominationes", "Second", "\u{1F3F0}"],
  [5, "Virtues", "Virtutes", "Second", "\u{1F98B}"],
  [4, "Authorities (Powers)", "Potestates", "Second", "\u{1FA96}"],
  [3, "Principals (Principalities)", "Principatus", "Third", "\u{1F9FE}"],
  [2, "Archangels", "Archangeli", "Third", "\u{2764}\u{FE0F}\u{200D}\u{1F525}"],
  [1, "Angels", "Angeli", "Third", "\u{1F48C}"],
] as const;

let database: DatabaseTestingModule;

async function choirId(name: string): Promise<string> {
  const choir = await choirNamed(name);

  return choir.id;
}

async function choirNamed(name: string): Promise<AngelicChoir> {
  return database.repository(AngelicChoir).findOneOrFail({
    relations: { sphere: true, subject: true },
    where: { subject: { name } },
  });
}

/** Seeds the categories and the Christianity tables, as the seed command does. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(SubjectService).seed(entityManager);
      await database.module.get(ChristianityService).seed(entityManager);
    },
  );
}

async function sinId(name: string): Promise<string> {
  const sin = await sinNamed(name);

  return sin.id;
}

async function sinNamed(name: string): Promise<Sin> {
  return database.repository(Sin).findOneOrFail({
    relations: { subject: true, virtue: { subject: true } },
    where: { subject: { name } },
  });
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

async function virtueNamed(name: string): Promise<Virtue> {
  return database.repository(Virtue).findOneOrFail({
    relations: { subject: true },
    where: { subject: { name } },
  });
}

describe(ChristianityService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [ChristianityService],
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

    it("names the tables in plural snake case", () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => TABLE_NAMES.includes(tableName))
        .toSorted();

      expect(tableNames).toStrictEqual(TABLE_NAMES);
    });
  });

  describe("seeding", () => {
    it("holds 7 sins, 7 virtues, 9 choirs and 3 spheres", async () => {
      await expect(database.repository(Sin).count()).resolves.toBe(7);
      await expect(database.repository(Virtue).count()).resolves.toBe(7);
      await expect(database.repository(AngelicChoir).count()).resolves.toBe(9);
      await expect(database.repository(ChoirSphere).count()).resolves.toBe(3);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await seedAll();

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs a wrong Latin name, sphere and emoji, keeping every row", async () => {
      const before = await snapshotTables("id");
      const third = await database
        .repository(ChoirSphere)
        .findOneByOrFail({ name: "Third" });

      await database
        .repository(AngelicChoir)
        .update(
          { id: await choirId("Seraphim") },
          { latinName: "X", sphere: third },
        );
      await database
        .repository(Subject)
        .update({ name: "Wrath" }, { emoji: null });
      await seedAll();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(choirNamed("Seraphim")).resolves.toMatchObject({
        latinName: "Seraphini",
        sphere: { name: "First" },
      });
      await expect(sinNamed("Wrath")).resolves.toMatchObject({
        subject: { emoji: "\u{1F4A2}" },
      });
    });
  });

  describe("the sins and virtues", () => {
    it.each(PAIRS.map((pair, index) => [index + 1, ...pair] as const))(
      "pairs sin %i, %s, with %s's opposite virtue %s, keeping each emoji and Latin name",
      async (
        order,
        sinName,
        sinEmoji,
        sinLatin,
        virtueName,
        virtueEmoji,
        virtueLatin,
      ) => {
        const sin = await sinNamed(sinName);
        const virtue = await virtueNamed(virtueName);

        expect(sin.virtue.subject.name).toBe(virtueName);
        expect(sin.latinName).toBe(sinLatin);
        expect(sin.subject).toMatchObject({
          emoji: sinEmoji,
          link: null,
          meaning: null,
          order,
          symbol: null,
        });
        expect(virtue.latinName).toBe(virtueLatin);
        expect(virtue.subject).toMatchObject({
          emoji: virtueEmoji,
          link: null,
          meaning: null,
          order,
          symbol: null,
        });
      },
    );

    it("pairs Wrath with Patience and Envy with Kindness, not the workbook's swap", async () => {
      await expect(sinNamed("Wrath")).resolves.toMatchObject({
        virtue: { subject: { emoji: "\u{1F9D8}", name: "Patience" } },
      });
      await expect(sinNamed("Envy")).resolves.toMatchObject({
        subject: { emoji: "\u{1F440}" },
        virtue: { subject: { emoji: "\u{1F49D}", name: "Kindness" } },
      });
    });

    it("gives every virtue to exactly one sin", async () => {
      const sins = await database
        .repository(Sin)
        .find({ relations: { virtue: { subject: true } } });

      expect(
        sins.map(({ virtue }) => virtue.subject.name).toSorted(),
      ).toStrictEqual(PAIRS.map((pair) => pair[3]).toSorted());
    });
  });

  describe("the angelic choirs", () => {
    it.each(CHOIRS)(
      "puts choir %i, %s (%s), in the %s sphere with its emoji",
      async (order, name, latinName, sphereName, emoji) => {
        const choir = await choirNamed(name);

        expect(choir.latinName).toBe(latinName);
        expect(choir.sphere.name).toBe(sphereName);
        expect(choir.subject).toMatchObject({
          emoji,
          link: null,
          meaning: null,
          order,
          symbol: null,
        });
      },
    );

    it("puts three choirs in each sphere, ordered 9 to 1", async () => {
      const choirs = await database
        .repository(AngelicChoir)
        .find({ relations: { sphere: true, subject: true } });
      const spheres = new Map<string, number[]>();

      for (const choir of choirs) {
        spheres.set(choir.sphere.name, [
          ...(spheres.get(choir.sphere.name) ?? []),
          choir.subject.order,
        ]);
      }

      expect(
        [...spheres]
          .map(([name, orders]) => [name, orders.toSorted()])
          .toSorted(),
      ).toStrictEqual([
        ["First", [7, 8, 9]],
        ["Second", [4, 5, 6]],
        ["Third", [1, 2, 3]],
      ]);
    });
  });

  describe("the constraints", () => {
    it("rejects two sins opposed by one virtue", async () => {
      const patience = await virtueNamed("Patience");

      await expect(
        database
          .repository(Sin)
          .update({ id: await sinId("Envy") }, { virtue: patience }),
      ).rejects.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
    });

    it("refuses to delete a virtue or a sphere a row uses", async () => {
      const patience = await virtueNamed("Patience");
      const first = await database
        .repository(ChoirSphere)
        .findOneByOrFail({ name: "First" });

      await expect(
        database.repository(Virtue).delete({ id: patience.id }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
      await expect(
        database.repository(ChoirSphere).delete({ id: first.id }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
    });
  });

  describe("typed rows", () => {
    it("deletes a typed row with its subject, and seeding restores it", async () => {
      const angels = await choirNamed("Angels");

      await database.repository(Subject).delete({ id: angels.subject.id });

      await expect(database.repository(AngelicChoir).count()).resolves.toBe(8);

      await seedAll();

      await expect(database.repository(AngelicChoir).count()).resolves.toBe(9);
    });
  });
});
