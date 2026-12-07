import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  findSubjectNamed,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { AstrologyPlanet } from "../astrology/modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
import { AstrologySign } from "../astrology/modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import { KabbalahWorld } from "../kabbalah/modules/kabbalah-world/kabbalah-world.entities";
import { KabbalahWorldService } from "../kabbalah/modules/kabbalah-world/kabbalah-world.service";

import { ElementService } from "./element.service";
import { Direction } from "./modules/cycle/modules/direction/direction.entities";
import { Season } from "./modules/cycle/modules/season/season.entities";
import { TimeOfDay } from "./modules/cycle/modules/time-of-day/time-of-day.entities";
import { ElementComposition } from "./modules/elemental/modules/element-composition/element-composition.entities";
import { ElementOperator } from "./modules/elemental/modules/element-operator/element-operator.entities";
import { Element } from "./modules/elemental/modules/element/element.entities";
import { Color } from "./modules/material/modules/color/color.entities";
import { Gemstone } from "./modules/material/modules/gemstone/gemstone.entities";
import { Metal } from "./modules/material/modules/metal/metal.entities";
import { NumberSubject } from "./modules/number-subject/number-subject.entities";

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
  "time_of_days",
];

/** The four primaries with season, time of day, direction, world, operator. */
const PRIMARY_ELEMENTS = [
  ["Fire", "Summer", "Noon", "South", "Atziluth (Emanation)", "Strengthen"],
  ["Water", "Autumn", "Dusk", "West", "Briah (Creation)", "Neutral"],
  ["Air", "Spring", "Dawn", "East", "Yetzirah (Formation)", "Weaken"],
  ["Earth", "Winter", "Midnight", "North", "Assiah (Action)", "Support"],
] as const;

/** Compound element, its two primaries, operator and festival season. */
const COMPOUND_ELEMENTS = [
  ["Energy", "Fire", "Fire", "Strengthen", "Midsummer"],
  ["Time", "Water", "Water", "Strengthen", "Mabon"],
  ["Space", "Air", "Air", "Strengthen", "Ostara"],
  ["Matter", "Earth", "Earth", "Strengthen", "Yule"],
  ["Steam", "Fire", "Water", "Weaken", null],
  ["Smoke", "Water", "Fire", "Weaken", null],
  ["Light", "Fire", "Air", "Support", null],
  ["Electricity", "Air", "Fire", "Support", null],
  ["Crystal", "Fire", "Earth", "Neutral", null],
  ["Metal", "Earth", "Fire", "Neutral", null],
  ["Snow", "Water", "Air", "Neutral", null],
  ["Ice", "Air", "Water", "Neutral", null],
  ["Wood", "Water", "Earth", "Support", null],
  ["Bone", "Earth", "Water", "Support", null],
  ["Sand", "Air", "Earth", "Weaken", null],
  ["Glass", "Earth", "Air", "Weaken", null],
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

/** Finds an element by the name of its subject. */
async function elementNamed(name: string): Promise<Element> {
  const elements = await loadElements();
  const element = elements.find((subject) => subject.name === name);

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
      timeOfDay: true,
      world: true,
    },
  });
}

/** Runs the element and astrology seeds as the CLI does, in dependency order. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(KabbalahWorldService).seed(entityManager);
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

describe(ElementService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [AstrologyService, ElementService, KabbalahWorldService],
    });
    astrologyService = database.module.get(AstrologyService);
    elementService = database.module.get(ElementService);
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
    it("holds every subject and lookup", async () => {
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
        .findOneOrFail({ where: { name: "Blue" } });
      const weaken = await database
        .repository(ElementOperator)
        .findOneByOrFail({ name: "Weaken" });
      const steam = await elementNamed("Steam");
      const fire = await elementNamed("Fire");

      await database
        .repository(Element)
        .update({ id: fire.id }, { season: winter });
      const ruby = await database
        .repository(Gemstone)
        .findOneByOrFail({ name: "Ruby" });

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
        .repository(Element)
        .update({ name: "Fire" }, { emoji: "🌋" });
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
            relations: { secondElement: true },
            where: { element: { id: steam.id } },
          })
          .then(({ secondElement }) => secondElement.name),
      ).resolves.toBe("Water");
      await expect(
        database.repository(Gemstone).findOneByOrFail({ name: "Ruby" }),
      ).resolves.toMatchObject({ month: 7 });
      await expect(
        findSubjectNamed(database, "element", "Fire"),
      ).resolves.toMatchObject({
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
          element.world?.name,
          element.operator?.name,
        ]).toStrictEqual([season, time, direction, world, operator]);
      },
    );

    it("keeps the four primaries at orders 1 to 4 and the 16 compounds at 5 to 20", async () => {
      const elements = await loadElements();

      expect(
        elements
          .map((subject) => subject.rank)
          .toSorted((first, second) => first - second),
      ).toStrictEqual(
        Array.from({ length: 20 }, (_unused, index) => index + 1),
      );
      expect(
        elements
          .filter((subject) => subject.rank <= 4)
          .map((subject) => subject.name)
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
              firstElement: true,
              operator: true,
              secondElement: true,
            },
            where: { element: { id: element.id } },
          });

        expect([
          composition.firstElement.name,
          composition.secondElement.name,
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
        .findOneByOrFail({ name: "Neutral" });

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
        .findOneByOrFail({ name: "Strengthen" });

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
          relations: { color: true },
          where: { name },
        });

        expect([
          gemstone.month,
          gemstone.color.name,
          gemstone.rank,
        ]).toStrictEqual([month, color, month]);
      },
    );

    it("rejects a month outside 1 to 12", async () => {
      const garnet = await database
        .repository(Gemstone)
        .findOneByOrFail({ name: "Garnet" });

      await expect(
        database.repository(Gemstone).update({ id: garnet.id }, { month: 13 }),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });

    it("adds Aqua and Purple after the twelve colors of subjects.py", async () => {
      await expect(
        findSubjectNamed(database, "color", "Aqua"),
      ).resolves.toMatchObject({
        emoji: "🩵",
        rank: 13,
      });
      await expect(
        findSubjectNamed(database, "color", "Purple"),
      ).resolves.toMatchObject({
        emoji: "💜",
        rank: 14,
      });
      await expect(
        findSubjectNamed(database, "color", "Gray"),
      ).resolves.toMatchObject({
        emoji: "🩶",
        rank: 12,
      });
    });
  });

  describe("planets and signs", () => {
    it.each(PLANET_METALS)(
      "links the planet %s to the metal %s",
      async (planet, metal) => {
        const row = await database.repository(AstrologyPlanet).findOneOrFail({
          relations: { metal: true },
          where: { name: planet },
        });

        expect(row.metal?.name).toBe(metal);
      },
    );

    it("gives the other planets no metal", async () => {
      const rows = await database.repository(AstrologyPlanet).find({
        relations: { metal: true },
      });
      const withoutMetal = rows
        .filter(({ metal }) => metal === null)
        .map((subject) => subject.name)
        .toSorted();

      expect(withoutMetal).toStrictEqual(PLANETS_WITHOUT_METAL.toSorted());
    });

    it.each(SIGN_ELEMENTS)(
      "links the sign %s to the element %s",
      async (sign, element) => {
        const row = await database.repository(AstrologySign).findOneOrFail({
          relations: { element: true },
          where: { name: sign },
        });

        expect(row.element?.name).toBe(element);
      },
    );

    it("gives Ophiuchus no element", async () => {
      const row = await database.repository(AstrologySign).findOneOrFail({
        relations: { element: true },
        where: { name: "Ophiuchus" },
      });

      expect(row.element).toBeNull();
    });
  });

  describe("symbols", () => {
    it("stores Fire with its emoji, symbol and note", async () => {
      await expect(
        findSubjectNamed(database, "element", "Fire"),
      ).resolves.toMatchObject({
        emoji: "🔥",
        note: "Fire stands for energy, passion, action, inspiration, drive, ambition and willpower.",
        symbol: "🜂",
      });
    });

    it("keeps variation selectors and operator signs in the compound elements", async () => {
      const matter = await findSubjectNamed(database, "element", "Matter");
      const steam = await findSubjectNamed(database, "element", "Steam");
      const sand = await findSubjectNamed(database, "element", "Sand");

      expect(matter.emoji).toBe("⚛️");
      expect(matter.note).toContain("Earth strengthened");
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
        ["Neutral", "/"],
        ["Strengthen", "*"],
        ["Support", "+"],
        ["Weaken", "-"],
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
      await expect(
        findSubjectNamed(database, "metal", "Gold"),
      ).resolves.toMatchObject({
        emoji: "🏅",
      });
      await expect(
        findSubjectNamed(database, "metal", "Tin"),
      ).resolves.toMatchObject({
        emoji: "🥫",
      });
      await expect(
        findSubjectNamed(database, "kabbalah-world", "Briah (Creation)"),
      ).resolves.toMatchObject({ emoji: "🎨", rank: 2 });
      await expect(
        findSubjectNamed(database, "color", "Pink"),
      ).resolves.toMatchObject({
        emoji: "🩷",
      });
      await expect(
        findSubjectNamed(database, "gemstone", "Opal"),
      ).resolves.toMatchObject({
        emoji: "🌈",
      });
      await expect(
        findSubjectNamed(database, "number", "Thirty Two"),
      ).resolves.toMatchObject({
        emoji: "3️⃣2️⃣",
        rank: 32,
        slug: "thirty-two",
      });
    });
  });

  describe("rows", () => {
    it("refuses a second metal with the name of one that exists", async () => {
      await expect(
        database
          .repository(Metal)
          .insert({ emoji: "🧪", name: "Gold", rank: 99, slug: "other-gold" }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("deletes a row", async () => {
      const subject = await findSubjectNamed(database, "number", "One");

      await database.repository(NumberSubject).delete({ id: subject.id });

      await expect(
        database.repository(NumberSubject).countBy({ id: subject.id }),
      ).resolves.toBe(0);

      await seedAll();

      await expect(database.repository(NumberSubject).count()).resolves.toBe(
        32,
      );
    });
  });
});
