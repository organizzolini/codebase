import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { ElementService } from "../element/element.service";
import { Subject } from "../subject/modules/subject/subject.entity";
import { SubjectService } from "../subject/subject.service";

import { AstrologyService } from "./astrology.service";
import { AspectClass } from "./modules/aspect-class/aspect-class.entity";
import { AstrologyAspect } from "./modules/astrology-aspect/astrology-aspect.entity";
import { AstrologyAsteroid } from "./modules/astrology-asteroid/astrology-asteroid.entity";
import { AstrologyHouse } from "./modules/astrology-house/astrology-house.entity";
import { AstrologyNode } from "./modules/astrology-node/astrology-node.entity";
import { AstrologyPlanet } from "./modules/astrology-planet/astrology-planet.entity";
import { AstrologySign } from "./modules/astrology-sign/astrology-sign.entity";
import { Modality } from "./modules/modality/modality.entity";
import { Polarity } from "./modules/polarity/polarity.entity";
import { Weekday } from "./modules/weekday/weekday.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";
const CHECK_VIOLATION_CODE = "23514";

const TABLE_NAMES = [
  "aspect_classes",
  "astrology_aspects",
  "astrology_asteroids",
  "astrology_houses",
  "astrology_nodes",
  "astrology_planets",
  "astrology_signs",
  "modalities",
  "polarities",
  "subjects",
  "weekdays",
];

/** Sign, modality and polarity (the workbook's Active is Positive, Passive is Negative). */
const SIGN_LINKS = [
  ["Aries", "Cardinal", "Positive"],
  ["Taurus", "Fixed", "Negative"],
  ["Gemini", "Mutable", "Positive"],
  ["Cancer", "Cardinal", "Negative"],
  ["Leo", "Fixed", "Positive"],
  ["Virgo", "Mutable", "Negative"],
  ["Libra", "Cardinal", "Positive"],
  ["Scorpio", "Fixed", "Negative"],
  ["Sagittarius", "Mutable", "Positive"],
  ["Capricorn", "Cardinal", "Negative"],
  ["Aquarius", "Fixed", "Positive"],
  ["Pisces", "Mutable", "Negative"],
] as const;

/** Domicile, exaltation, detriment and fall of each sign, from the corrected table. */
const DIGNITIES = [
  ["Aries", "Mars", "Sun", "Venus", "Saturn"],
  ["Taurus", "Venus", "Moon", "Pluto", "Uranus"],
  ["Gemini", "Mercury", "Mercury", "Jupiter", "Venus"],
  ["Cancer", "Moon", "Jupiter", "Saturn", "Mars"],
  ["Leo", "Sun", "Neptune", "Uranus", "Pluto"],
  ["Virgo", "Mercury", "Mercury", "Neptune", "Venus"],
  ["Libra", "Venus", "Saturn", "Mars", "Sun"],
  ["Scorpio", "Pluto", "Uranus", "Venus", "Moon"],
  ["Sagittarius", "Jupiter", "Venus", "Mercury", "Mercury"],
  ["Capricorn", "Saturn", "Mars", "Moon", "Jupiter"],
  ["Aquarius", "Uranus", "Pluto", "Sun", "Neptune"],
  ["Pisces", "Neptune", "Venus", "Mercury", "Mercury"],
] as const;

/** Name, class, angle, numerator and denominator of each aspect. */
const ASPECTS = [
  ["Conjunction", "Major", 0, 1, 1],
  ["Semisextile", "Major", 30, 1, 12],
  ["Sextile", "Major", 60, 1, 6],
  ["Square", "Major", 90, 1, 4],
  ["Trine", "Major", 120, 1, 3],
  ["Quincunx", "Major", 150, 5, 12],
  ["Opposition", "Major", 180, 1, 2],
  ["Semisquare", "Minor", 45, 1, 8],
  ["Septile", "Minor", 51.43, 1, 7],
  ["Quintile", "Minor", 72, 1, 5],
  ["Sesquiquadrate", "Minor", 135, 3, 8],
  ["Biquintile", "Minor", 144, 2, 5],
  ["Novile", "Minor", 40, 1, 9],
  ["Decile", "Minor", 36, 1, 10],
  ["Undecile", "Minor", 32.73, 1, 11],
  ["Binovile", "Minor", 80, 2, 9],
  ["Biseptile", "Minor", 102.86, 2, 7],
  ["Tredecile", "Minor", 108, 3, 10],
] as const;

const WEEKDAY_PLANETS = [
  ["Sunday", "Sun"],
  ["Monday", "Moon"],
  ["Tuesday", "Mars"],
  ["Wednesday", "Mercury"],
  ["Thursday", "Jupiter"],
  ["Friday", "Venus"],
  ["Saturday", "Saturn"],
] as const;

let database: DatabaseTestingModule;
let astrologyService: AstrologyService;
let elementService: ElementService;
let subjectService: SubjectService;

/** The sign rows with the names of everything they link to. */
async function loadSigns(): Promise<AstrologySign[]> {
  return database.repository(AstrologySign).find({
    relations: {
      detrimentPlanet: { subject: true },
      domicilePlanet: { subject: true },
      element: { subject: true },
      exaltationPlanet: { subject: true },
      fallPlanet: { subject: true },
      modality: { subject: true },
      polarity: { subject: true },
      subject: true,
    },
  });
}

/** Runs the category, element and astrology seeds as the CLI does, in dependency order, in one transaction. */
async function seedAstrology(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await subjectService.seed(entityManager);
      await elementService.seed(entityManager);
      await astrologyService.seed(entityManager);
    },
  );
}

/** Finds a sign by the name of its subject. */
function signNamed(
  signs: readonly AstrologySign[],
  name: string,
): AstrologySign {
  const sign = signs.find(({ subject }) => subject.name === name);

  if (sign === undefined) {
    throw new Error(`No sign named ${name}.`);
  }

  return sign;
}

/** Every row of the astrology tables, so two snapshots can be compared. */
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

describe(AstrologyService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [AstrologyService, ElementService],
    });
    astrologyService = database.module.get(AstrologyService);
    elementService = database.module.get(ElementService);
    subjectService = database.module.get(SubjectService);
    await seedAstrology();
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
    it("holds every subject and typed row", async () => {
      await expect(database.repository(AstrologySign).count()).resolves.toBe(
        13,
      );
      await expect(database.repository(AstrologyPlanet).count()).resolves.toBe(
        10,
      );
      await expect(database.repository(AstrologyNode).count()).resolves.toBe(2);
      await expect(
        database.repository(AstrologyAsteroid).count(),
      ).resolves.toBe(6);
      await expect(database.repository(AstrologyAspect).count()).resolves.toBe(
        18,
      );
      await expect(database.repository(AstrologyHouse).count()).resolves.toBe(
        12,
      );
      await expect(database.repository(Modality).count()).resolves.toBe(3);
      await expect(database.repository(Polarity).count()).resolves.toBe(2);
      await expect(database.repository(Weekday).count()).resolves.toBe(7);
      await expect(database.repository(AspectClass).count()).resolves.toBe(2);
    });

    it("seeds the two nodes that subjects.py keeps outside its list", async () => {
      const nodes = await database
        .repository(AstrologyNode)
        .find({ relations: { subject: true } });

      expect(
        nodes.map(({ subject }) => [subject.name, subject.order]).toSorted(),
      ).toStrictEqual([
        ["North Node", 1],
        ["South Node", 2],
      ]);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await seedAstrology();

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs drift in a link, a column and a symbolic field, keeping every row", async () => {
      const before = await snapshotTables("id");
      const saturn = await database
        .repository(AstrologyPlanet)
        .findOneByOrFail({ subject: { name: "Saturn" } });

      const monday = await database
        .repository(Weekday)
        .findOneByOrFail({ subject: { name: "Monday" } });
      const fixed = await database
        .repository(Modality)
        .findOneByOrFail({ subject: { name: "Fixed" } });
      const quincunx = await database
        .repository(AstrologyAspect)
        .findOneByOrFail({ subject: { name: "Quincunx" } });

      await database
        .repository(Weekday)
        .update({ id: monday.id }, { planet: saturn });
      await database
        .repository(Modality)
        .update({ id: fixed.id }, { chemical: "Wrong" });
      await database
        .repository(AstrologyAspect)
        .update({ id: quincunx.id }, { fractionNumerator: 1 });
      await database
        .repository(Subject)
        .update({ name: "Aries" }, { emoji: null });
      await seedAstrology();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(
        database
          .repository(Weekday)
          .findOneOrFail({
            relations: { planet: { subject: true } },
            where: { subject: { name: "Monday" } },
          })
          .then(({ planet }) => planet.subject.name),
      ).resolves.toBe("Moon");
      await expect(
        database
          .repository(Modality)
          .findOneByOrFail({ subject: { name: "Fixed" } }),
      ).resolves.toMatchObject({ chemical: "Salt" });
      await expect(
        database
          .repository(AstrologyAspect)
          .findOneByOrFail({ subject: { name: "Quincunx" } }),
      ).resolves.toMatchObject({
        fractionDenominator: 12,
        fractionNumerator: 5,
      });
      await expect(
        subjectNamed("astrology-sign", "Aries"),
      ).resolves.toMatchObject({
        emoji: "♈️",
      });
    });

    it("fails naming the category when one was not seeded, leaving nothing behind", async () => {
      const before = await snapshotTables();

      await expect(
        database.dataSource.transaction(async (entityManager) => {
          await entityManager.query(
            `UPDATE "${SCHEMA_NAME}"."subject_categories" SET slug = 'renamed' WHERE slug = 'weekday'`,
          );
          await astrologyService.seed(entityManager);
        }),
      ).rejects.toThrow("The subject category weekday does not exist.");
      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });
  });

  describe("signs", () => {
    it.each(SIGN_LINKS)(
      "links %s to its modality %s and polarity %s",
      async (name, modality, polarity) => {
        const sign = signNamed(await loadSigns(), name);

        expect(sign.modality?.subject.name).toBe(modality);
        expect(sign.polarity?.subject.name).toBe(polarity);
      },
    );

    it("links the 48 dignities of the twelve signs to planets", async () => {
      const signs = await loadSigns();
      let checkedCells = 0;

      for (const [name, domicile, exaltation, detriment, fall] of DIGNITIES) {
        const sign = signNamed(signs, name);

        expect([
          sign.domicilePlanet?.subject.name,
          sign.exaltationPlanet?.subject.name,
          sign.detrimentPlanet?.subject.name,
          sign.fallPlanet?.subject.name,
        ]).toStrictEqual([domicile, exaltation, detriment, fall]);

        checkedCells += 4;
      }

      expect(checkedCells).toBe(48);
    });

    it("keeps Gemini's exaltation, Sagittarius and the outer planets as given", async () => {
      const signs = await loadSigns();

      expect(signNamed(signs, "Gemini").exaltationPlanet?.subject.name).toBe(
        "Mercury",
      );
      expect(signNamed(signs, "Sagittarius").fallPlanet?.subject.name).toBe(
        "Mercury",
      );
      expect(signNamed(signs, "Aquarius").exaltationPlanet?.subject.name).toBe(
        "Pluto",
      );
    });

    it("gives Ophiuchus no links, only its emoji and symbol", async () => {
      const sign = signNamed(await loadSigns(), "Ophiuchus");

      expect(sign).toMatchObject({
        detrimentPlanet: null,
        domicilePlanet: null,
        element: null,
        exaltationPlanet: null,
        fallPlanet: null,
        modality: null,
        polarity: null,
      });
      expect(sign.subject).toMatchObject({
        emoji: "⛎",
        link: null,
        meaning: null,
        order: 13,
        symbol: "⛎︎",
      });
    });

    it("stores Aries with its emoji, symbol, meaning and full link", async () => {
      const aries = signNamed(await loadSigns(), "Aries").subject;

      expect(aries).toMatchObject({
        emoji: "♈️",
        link: "https://labyrinthos.co/blogs/astrology-horoscope-zodiac-signs/the-zodiac-sign-aries-symbol-personality-strengths-weaknesses",
        meaning:
          "Brave, powerful, direct, independent, innocent, assertive, fearless",
        slug: "aries",
        symbol: "♈︎",
      });
      expect(aries.emoji).toHaveLength(2);
      expect(aries.symbol).toHaveLength(2);
    });
  });

  describe("polarities and modalities", () => {
    it("maps the workbook's Active to Positive and Passive to Negative", async () => {
      const polarities = await database
        .repository(Polarity)
        .find({ relations: { subject: true } });

      expect(
        polarities
          .map(({ subject }) => [subject.name, subject.order, subject.emoji])
          .toSorted(),
      ).toStrictEqual([
        ["Negative", 0, "➖"],
        ["Positive", 1, "➕"],
      ]);
      expect(
        polarities.find(({ subject }) => subject.name === "Positive")?.subject
          .meaning,
      ).toContain("focuses energy outward");
    });

    it("stores each modality's chemical and symbol", async () => {
      const modalities = await database
        .repository(Modality)
        .find({ relations: { subject: true } });

      expect(
        modalities
          .map(({ chemical, subject }) => [
            subject.name,
            chemical,
            subject.symbol,
          ])
          .toSorted(),
      ).toStrictEqual([
        ["Cardinal", "Sulfur", "🜍"],
        ["Fixed", "Salt", "🜔"],
        ["Mutable", "Mercury", "☿"],
      ]);
    });
  });

  describe("weekdays", () => {
    it.each(WEEKDAY_PLANETS)("rules %s by %s", async (name, planet) => {
      const weekday = await database.repository(Weekday).findOneOrFail({
        relations: { planet: { subject: true }, subject: true },
        where: { subject: { name } },
      });

      expect(weekday.planet.subject.name).toBe(planet);
    });

    it("keeps the subjects.py order, with Monday first", async () => {
      const monday = await subjectNamed("weekday", "Monday");
      const sunday = await subjectNamed("weekday", "Sunday");

      expect([
        monday.order,
        sunday.order,
        monday.emoji,
        sunday.meaning,
      ]).toStrictEqual([1, 7, "🔵", "Rest"]);
    });
  });

  describe("aspects", () => {
    it.each(ASPECTS)(
      "stores %s as a %s aspect of %s degrees, %s/%s of a circle",
      async (name, aspectClass, angle, numerator, denominator) => {
        const aspect = await database
          .repository(AstrologyAspect)
          .findOneOrFail({
            relations: { aspectClass: true },
            where: { subject: { name } },
          });

        expect(aspect).toMatchObject({
          angle,
          fractionDenominator: denominator,
          fractionNumerator: numerator,
        });
        expect(aspect.aspectClass.name).toBe(aspectClass);
      },
    );

    it("recovers the Quincunx's fraction, five twelfths", async () => {
      await expect(
        database
          .repository(AstrologyAspect)
          .findOneByOrFail({ subject: { name: "Quincunx" } }),
      ).resolves.toMatchObject({
        angle: 150,
        fractionDenominator: 12,
        fractionNumerator: 5,
      });
    });

    it("numbers the 18 aspects 1 to 18, dropping the duplicate Tredecile", async () => {
      const aspects = await database
        .repository(Subject)
        .find({ where: { category: { slug: "astrology-aspect" } } });

      expect(
        aspects
          .map(({ order }) => order)
          .toSorted((left, right) => left - right),
      ).toStrictEqual(Array.from({ length: 18 }, (_, index) => index + 1));
    });

    it("rejects an angle of a full circle and a zero denominator", async () => {
      const trine = await subjectNamed("astrology-aspect", "Trine");
      const aspectClass = await database
        .repository(AspectClass)
        .findOneByOrFail({ name: "Major" });
      const extra = await database.repository(Subject).save({
        category: trine.category,
        name: "Extra",
        order: 99,
        slug: "extra",
      });
      const insert = async (
        angle: number,
        denominator: number,
      ): Promise<unknown> =>
        database.repository(AstrologyAspect).insert({
          angle,
          aspectClass,
          fractionDenominator: denominator,
          fractionNumerator: 1,
          subject: extra,
        });

      await expect(insert(360, 1)).rejects.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
      await expect(insert(60, 0)).rejects.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });

      await database.repository(Subject).delete({ id: extra.id });
    });
  });

  describe("symbolic columns", () => {
    it("stores a planet, an asteroid, a house and an aspect with their symbols", async () => {
      const vesta = await subjectNamed("astrology-asteroid", "Vesta");
      const pluto = await subjectNamed("astrology-planet", "Pluto");
      const firstHouse = await subjectNamed(
        "astrology-house",
        "First House (Ascendant)",
      );
      const semisextile = await subjectNamed("astrology-aspect", "Semisextile");
      const septile = await subjectNamed("astrology-aspect", "Septile");

      expect(vesta).toMatchObject({ emoji: "🐦‍🔥", link: null, symbol: "⚶" });
      expect(pluto).toMatchObject({
        emoji: "👟",
        link: "https://labyrinthos.co/blogs/astrology-horoscope-zodiac-signs/pluto-astrology-symbol-characteristics-planet-energy",
        symbol: "♇",
      });
      expect(firstHouse).toMatchObject({
        emoji: "🪞",
        meaning: "Self, Identity, Consciousness, Ego, Our Focus, Appearance",
      });
      expect(semisextile).toMatchObject({
        emoji: "🕐",
        meaning: null,
        symbol: "⚺",
      });
      expect(septile).toMatchObject({ emoji: null, symbol: "S" });
    });

    it("leaves the workbook's Rising and Falling points out", async () => {
      await expect(
        database.repository(Subject).countBy({ name: "Rising" }),
      ).resolves.toBe(0);
    });
  });

  describe("constraints", () => {
    it("allows one typed row per subject", async () => {
      const subject = await subjectNamed("astrology-planet", "Sun");

      await expect(
        database.repository(AstrologyPlanet).insert({ subject }),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("refuses to delete a planet a sign links to", async () => {
      await expect(
        database.dataSource.query(
          `DELETE FROM "${SCHEMA_NAME}"."astrology_planets"`,
        ),
      ).rejects.toMatchObject({ code: RESTRICT_VIOLATION_CODE });
    });

    it("deletes the typed row with its subject", async () => {
      const northNode = await subjectNamed("astrology-node", "North Node");

      await database.repository(Subject).delete({ id: northNode.id });

      await expect(database.repository(AstrologyNode).count()).resolves.toBe(1);

      await seedAstrology();

      await expect(database.repository(AstrologyNode).count()).resolves.toBe(2);
    });
  });
});
