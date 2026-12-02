import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import { AstrologySign } from "../astrology/modules/astrology-sign/astrology-sign.entity";
import { Subject } from "../subject/modules/subject/subject.entity";
import { SubjectService } from "../subject/subject.service";

import { ElementService } from "./element.service";
import { Color } from "./modules/color/color.entity";
import { Direction } from "./modules/direction/direction.entity";
import { ElementComposition } from "./modules/element-composition/element-composition.entity";
import { ElementOperator } from "./modules/element-operator/element-operator.entity";
import { Element } from "./modules/element/element.entity";
import { Gemstone } from "./modules/gemstone/gemstone.entity";
import { KabbalahWorld } from "./modules/kabbalah-world/kabbalah-world.entity";
import { Metal } from "./modules/metal/metal.entity";
import { NumberSubject } from "./modules/number-subject/number-subject.entity";
import { Season } from "./modules/season/season.entity";
import { TimeOfDay } from "./modules/time-of-day/time-of-day.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";
const CHECK_VIOLATION_CODE = "23514";

const TABLE_NAMES = [
  "astrology_planets",
  "astrology_signs",
  "colors",
  "directions",
  "element_compositions",
  "element_operators",
  "elements",
  "gemstones",
  "kabbalah_worlds",
  "metals",
  "numbers",
  "seasons",
  "subjects",
  "time_of_days",
];

/** The four primaries with season, time of day, direction, world, operator. */
const PRIMARY_ELEMENTS = [
  ["Fire", "Summer", "Noon", "South", "Atziluth (Emanation)", "strengthen"],
  ["Water", "Autumn", "Dusk", "West", "Briah (Creation)", "neutral"],
  ["Air", "Spring", "Dawn", "East", "Yetzirah (Formation)", "weaken"],
  ["Earth", "Winter", "Midnight", "North", "Assiah (Action)", "support"],
] as const;

/** Compound element, its two primaries, operator and festival season. */
const COMPOUND_ELEMENTS = [
  ["Energy", "Fire", "Fire", "strengthen", "Midsummer"],
  ["Time", "Water", "Water", "strengthen", "Mabon"],
  ["Space", "Air", "Air", "strengthen", "Ostara"],
  ["Matter", "Earth", "Earth", "strengthen", "Yule"],
  ["Steam", "Fire", "Water", "weaken", null],
  ["Smoke", "Water", "Fire", "weaken", null],
  ["Light", "Fire", "Air", "support", null],
  ["Electricity", "Air", "Fire", "support", null],
  ["Crystal", "Fire", "Earth", "neutral", null],
  ["Metal", "Earth", "Fire", "neutral", null],
  ["Snow", "Water", "Air", "neutral", null],
  ["Ice", "Air", "Water", "neutral", null],
  ["Wood", "Water", "Earth", "support", null],
  ["Bone", "Earth", "Water", "support", null],
  ["Sand", "Air", "Earth", "weaken", null],
  ["Glass", "Earth", "Air", "weaken", null],
] as const;

/** Gemstone, birth month and color, as the workbook gives them. */
const GEMSTONES = [
  ["Garnet", 1, "Red"],
  ["Amethyst", 2, "Blue"],
  ["Aquamarine", 3, "Aqua"],
  ["Diamond", 4, "White"],
  ["Emerald", 5, "Green"],
  ["Pearl", 6, "White"],
  ["Ruby", 7, "Red"],
  ["Peridot", 8, "Green"],
  ["Sapphire", 9, "Blue"],
  ["Opal", 10, "Orange"],
  ["Topaz", 11, "Green"],
  ["Turquoise", 12, "Blue"],
] as const;

const PLANET_METALS = [
  ["Sun", "Gold"],
  ["Mercury", "Mercury"],
  ["Venus", "Copper"],
  ["Moon", "Silver"],
  ["Mars", "Iron"],
  ["Jupiter", "Tin"],
  ["Saturn", "Lead"],
] as const;

const PLANETS_WITHOUT_METAL = ["Uranus", "Neptune", "Pluto"];

const SIGN_ELEMENTS = [
  ["Aries", "Fire"],
  ["Taurus", "Earth"],
  ["Gemini", "Air"],
  ["Cancer", "Water"],
  ["Leo", "Fire"],
  ["Virgo", "Earth"],
  ["Libra", "Air"],
  ["Scorpio", "Water"],
  ["Sagittarius", "Fire"],
  ["Capricorn", "Earth"],
  ["Aquarius", "Air"],
  ["Pisces", "Water"],
] as const;

let database: DatabaseTestingModule;
let elementService: ElementService;
let astrologyService: AstrologyService;
let subjectService: SubjectService;

/** Finds an element by the name of its subject. */
async function elementNamed(name: string): Promise<Element> {
  const elements = await loadElements();
  const element = elements.find(({ subject }) => subject.name === name);

  if (element === undefined) {
    throw new Error(`No element named ${name}.`);
  }

  return element;
}

/** The rows of an element table with the names of what they link to. */
async function loadElements(): Promise<Element[]> {
  return database.repository(Element).find({
    relations: {
      direction: true,
      operator: true,
      season: true,
      subject: true,
      timeOfDay: true,
      world: { subject: true },
    },
  });
}

/** Runs the category, element and astrology seeds as the CLI does, in dependency order. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await subjectService.seed(entityManager);
      await elementService.seed(entityManager);
      await astrologyService.seed(entityManager);
    },
  );
}

/** Every row of the tables this module owns or links, so two snapshots can be compared. */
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

/** Reads a subject by category slug and name. */
async function subjectNamed(
  categorySlug: string,
  name: string,
): Promise<Subject> {
  return database.repository(Subject).findOneOrFail({
    relations: { category: true },
    where: { category: { slug: categorySlug }, name },
  });
}

describe(ElementService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [AstrologyService, ElementService],
    });
    astrologyService = database.module.get(AstrologyService);
    elementService = database.module.get(ElementService);
    subjectService = database.module.get(SubjectService);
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
    it("holds every subject, typed row and lookup", async () => {
      await expect(database.repository(Element).count()).resolves.toBe(20);
      await expect(
        database.repository(ElementComposition).count(),
      ).resolves.toBe(16);
      await expect(database.repository(Color).count()).resolves.toBe(14);
      await expect(database.repository(Metal).count()).resolves.toBe(7);
      await expect(database.repository(Gemstone).count()).resolves.toBe(12);
      await expect(database.repository(NumberSubject).count()).resolves.toBe(
        32,
      );
      await expect(database.repository(KabbalahWorld).count()).resolves.toBe(4);
      await expect(database.repository(Season).count()).resolves.toBe(8);
      await expect(database.repository(TimeOfDay).count()).resolves.toBe(4);
      await expect(database.repository(Direction).count()).resolves.toBe(4);
      await expect(database.repository(ElementOperator).count()).resolves.toBe(
        4,
      );
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await seedAll();

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs drift in a link, a column, a composition and a symbolic field, keeping every row", async () => {
      const before = await snapshotTables("id");
      const winter = await database
        .repository(Season)
        .findOneByOrFail({ name: "Winter" });
      const blue = await database
        .repository(Color)
        .findOneOrFail({ where: { subject: { name: "Blue" } } });
      const weaken = await database
        .repository(ElementOperator)
        .findOneByOrFail({ name: "weaken" });
      const steam = await elementNamed("Steam");
      const fire = await elementNamed("Fire");

      await database
        .repository(Element)
        .update({ id: fire.id }, { season: winter });
      const ruby = await database
        .repository(Gemstone)
        .findOneByOrFail({ subject: { name: "Ruby" } });

      await database
        .repository(Gemstone)
        .update({ id: ruby.id }, { color: blue, month: 1 });
      await database
        .repository(ElementComposition)
        .update({ element: { id: steam.id } }, { operator: weaken });
      await database
        .repository(ElementComposition)
        .update({ element: { id: steam.id } }, { secondElement: fire });
      await database
        .repository(Subject)
        .update({ name: "Fire" }, { emoji: null });
      await database
        .repository(Element)
        .update({ id: steam.id }, { season: winter });
      await seedAll();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(elementNamed("Fire")).resolves.toMatchObject({
        season: { name: "Summer" },
      });
      await expect(elementNamed("Steam")).resolves.toMatchObject({
        season: null,
      });
      await expect(
        database
          .repository(ElementComposition)
          .findOneOrFail({
            relations: { secondElement: { subject: true } },
            where: { element: { id: steam.id } },
          })
          .then(({ secondElement }) => secondElement.subject.name),
      ).resolves.toBe("Water");
      await expect(
        database
          .repository(Gemstone)
          .findOneByOrFail({ subject: { name: "Ruby" } }),
      ).resolves.toMatchObject({ month: 7 });
      await expect(subjectNamed("element", "Fire")).resolves.toMatchObject({
        emoji: "🔥",
      });
    });
  });

  describe("the element wheel", () => {
    it.each(PRIMARY_ELEMENTS)(
      "gives %s the season %s, time %s, direction %s, world %s and operator %s",
      async (name, season, time, direction, world, operator) => {
        const element = await elementNamed(name);

        expect([
          element.season?.name,
          element.timeOfDay?.name,
          element.direction?.name,
          element.world?.subject.name,
          element.operator?.name,
        ]).toStrictEqual([season, time, direction, world, operator]);
      },
    );

    it("keeps the four primaries at orders 1 to 4 and the 16 compounds at 5 to 20", async () => {
      const elements = await loadElements();

      expect(
        elements
          .map(({ subject }) => subject.order)
          .toSorted((first, second) => first - second),
      ).toStrictEqual(
        Array.from({ length: 20 }, (_unused, index) => index + 1),
      );
      expect(
        elements
          .filter(({ subject }) => subject.order <= 4)
          .map(({ subject }) => subject.name)
          .toSorted(),
      ).toStrictEqual(["Air", "Earth", "Fire", "Water"]);
    });
  });

  describe("compound elements", () => {
    it.each(COMPOUND_ELEMENTS)(
      "makes %s of %s and %s with the operator %s and the season %s",
      async (name, first, second, operator, season) => {
        const element = await elementNamed(name);
        const composition = await database
          .repository(ElementComposition)
          .findOneOrFail({
            relations: {
              firstElement: { subject: true },
              operator: true,
              secondElement: { subject: true },
            },
            where: { element: { id: element.id } },
          });

        expect([
          composition.firstElement.subject.name,
          composition.secondElement.subject.name,
          composition.operator.name,
          element.season?.name ?? null,
        ]).toStrictEqual([first, second, operator, season]);
        expect([
          element.timeOfDay,
          element.direction,
          element.world,
          element.operator,
        ]).toStrictEqual([null, null, null, null]);
      },
    );

    it("rejects a second composition for the same compound element", async () => {
      const steam = await elementNamed("Steam");
      const fire = await elementNamed("Fire");
      const neutral = await database
        .repository(ElementOperator)
        .findOneByOrFail({ name: "neutral" });

      await expect(
        database.repository(ElementComposition).insert({
          element: steam,
          firstElement: fire,
          operator: neutral,
          secondElement: fire,
        }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("refuses to delete an element or operator that a composition uses", async () => {
      const fire = await elementNamed("Fire");
      const strengthen = await database
        .repository(ElementOperator)
        .findOneByOrFail({ name: "strengthen" });

      await expect(
        database.repository(Element).delete({ id: fire.id }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
      await expect(
        database.repository(ElementOperator).delete({ id: strengthen.id }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
    });
  });

  describe("gemstones", () => {
    it.each(GEMSTONES)(
      "gives %s the month %i and the color %s",
      async (name, month, color) => {
        const gemstone = await database.repository(Gemstone).findOneOrFail({
          relations: { color: { subject: true }, subject: true },
          where: { subject: { name } },
        });

        expect([
          gemstone.month,
          gemstone.color.subject.name,
          gemstone.subject.order,
        ]).toStrictEqual([month, color, month]);
      },
    );

    it("rejects a month outside 1 to 12", async () => {
      const garnet = await database
        .repository(Gemstone)
        .findOneByOrFail({ subject: { name: "Garnet" } });

      await expect(
        database.repository(Gemstone).update({ id: garnet.id }, { month: 13 }),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });

    it("adds Aqua and Purple after the twelve colors of subjects.py", async () => {
      await expect(subjectNamed("color", "Aqua")).resolves.toMatchObject({
        emoji: "🩵",
        order: 13,
      });
      await expect(subjectNamed("color", "Purple")).resolves.toMatchObject({
        emoji: "💜",
        order: 14,
      });
      await expect(subjectNamed("color", "Gray")).resolves.toMatchObject({
        emoji: "🩶",
        order: 12,
      });
    });
  });

  describe("planets and signs", () => {
    it.each(PLANET_METALS)(
      "links the planet %s to the metal %s",
      async (planet, metal) => {
        const row = await database.repository(AstrologyPlanet).findOneOrFail({
          relations: { metal: { subject: true } },
          where: { subject: { name: planet } },
        });

        expect(row.metal?.subject.name).toBe(metal);
      },
    );

    it("gives the other planets no metal", async () => {
      const rows = await database.repository(AstrologyPlanet).find({
        relations: { metal: true, subject: true },
      });
      const withoutMetal = rows
        .filter(({ metal }) => metal === null)
        .map(({ subject }) => subject.name)
        .toSorted();

      expect(withoutMetal).toStrictEqual(PLANETS_WITHOUT_METAL.toSorted());
    });

    it.each(SIGN_ELEMENTS)(
      "links the sign %s to the element %s",
      async (sign, element) => {
        const row = await database.repository(AstrologySign).findOneOrFail({
          relations: { element: { subject: true } },
          where: { subject: { name: sign } },
        });

        expect(row.element?.subject.name).toBe(element);
      },
    );

    it("gives Ophiuchus no element", async () => {
      const row = await database.repository(AstrologySign).findOneOrFail({
        relations: { element: true },
        where: { subject: { name: "Ophiuchus" } },
      });

      expect(row.element).toBeNull();
    });
  });

  describe("symbols", () => {
    it("stores Fire with its emoji, symbol and meaning", async () => {
      await expect(subjectNamed("element", "Fire")).resolves.toMatchObject({
        emoji: "🔥",
        link: null,
        meaning:
          "energy, passion, action, inspiration, drive, ambition, willpower",
        symbol: "🜂",
      });
    });

    it("keeps variation selectors and operator signs in the compound elements", async () => {
      const matter = await subjectNamed("element", "Matter");
      const steam = await subjectNamed("element", "Steam");
      const sand = await subjectNamed("element", "Sand");

      expect(matter).toMatchObject({ emoji: "⚛️", meaning: null });
      expect(matter.emoji).toHaveLength(2);
      expect(matter.symbol).toBe("🜃*🜃");
      expect(steam).toMatchObject({ emoji: "♨️", symbol: "🜂-🜄" });
      expect(sand).toMatchObject({ emoji: "🏜️", symbol: "🜁🜃" });
    });

    it("stores the operators' signs and the lookups' emoji", async () => {
      const operators = await database.repository(ElementOperator).find();

      expect(
        operators.map(({ name, symbol }) => [name, symbol]).toSorted(),
      ).toStrictEqual([
        ["neutral", "/"],
        ["strengthen", "*"],
        ["support", "+"],
        ["weaken", "-"],
      ]);
      await expect(
        database.repository(Season).findOneByOrFail({ name: "Summer" }),
      ).resolves.toMatchObject({ emoji: "🌴" });
      await expect(
        database.repository(Season).findOneByOrFail({ name: "Midsummer" }),
      ).resolves.toMatchObject({ emoji: null });
      await expect(
        database.repository(Direction).findOneByOrFail({ name: "North" }),
      ).resolves.toMatchObject({ emoji: "⬆️" });
      await expect(
        database.repository(TimeOfDay).findOneByOrFail({ name: "Dusk" }),
      ).resolves.toMatchObject({ emoji: "🕘" });
    });

    it("stores the metals, worlds and colors with their emoji, and gemstones and numbers with none", async () => {
      await expect(subjectNamed("metal", "Gold")).resolves.toMatchObject({
        emoji: "🏅",
      });
      await expect(subjectNamed("metal", "Tin")).resolves.toMatchObject({
        emoji: "🗑️",
      });
      await expect(
        subjectNamed("kabbalah-world", "Briah (Creation)"),
      ).resolves.toMatchObject({ emoji: "🎨", order: 2 });
      await expect(subjectNamed("color", "Pink")).resolves.toMatchObject({
        emoji: null,
      });
      await expect(subjectNamed("gemstone", "Opal")).resolves.toMatchObject({
        emoji: null,
        meaning: null,
      });
      await expect(subjectNamed("number", "Thirty Two")).resolves.toMatchObject(
        { emoji: null, order: 32, slug: "thirty-two" },
      );
    });
  });

  describe("typed rows", () => {
    it("allows one typed row per subject", async () => {
      const gold = await subjectNamed("metal", "Gold");

      await expect(
        database.repository(Metal).insert({ subject: gold }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("deletes a typed row with its subject", async () => {
      const subject = await subjectNamed("number", "One");

      await database.repository(Subject).delete({ id: subject.id });

      await expect(
        database
          .repository(NumberSubject)
          .countBy({ subject: { id: subject.id } }),
      ).resolves.toBe(0);

      await seedAll();

      await expect(database.repository(NumberSubject).count()).resolves.toBe(
        32,
      );
    });
  });
});
