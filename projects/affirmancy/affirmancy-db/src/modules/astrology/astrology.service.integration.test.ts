import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  findSubjectNamed,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { ElementService } from "../element/element.service";
import { KabbalahWorldService } from "../kabbalah/modules/kabbalah-world/kabbalah-world.service";

import { AstrologyService } from "./astrology.service";
import { AstrologyAsteroid } from "./modules/celestial-body/modules/astrology-asteroid/astrology-asteroid.entities";
import { AstrologyNode } from "./modules/celestial-body/modules/astrology-node/astrology-node.entities";
import { AstrologyPlanet } from "./modules/celestial-body/modules/astrology-planet/astrology-planet.entities";
import { Weekday } from "./modules/celestial-body/modules/weekday/weekday.entities";
import { AspectClass } from "./modules/chart/modules/aspect-class/aspect-class.entities";
import { AstrologyAspect } from "./modules/chart/modules/astrology-aspect/astrology-aspect.entities";
import { AstrologyHouse } from "./modules/chart/modules/astrology-house/astrology-house.entities";
import { AstrologySign } from "./modules/zodiac/modules/astrology-sign/astrology-sign.entities";
import { Modality } from "./modules/zodiac/modules/modality/modality.entities";
import { Polarity } from "./modules/zodiac/modules/polarity/polarity.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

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

/** The sign rows with the names of everything they link to. */
async function loadSigns(): Promise<AstrologySign[]> {
  return database.repository(AstrologySign).find({
    relations: {
      detrimentPlanet: true,
      domicilePlanet: true,
      element: true,
      exaltationPlanet: true,
      fallPlanet: true,
      modality: true,
      polarity: true,
    },
  });
}

/** Runs the element and astrology seeds as the CLI does, in dependency order, in one transaction. */
async function seedAstrology(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(KabbalahWorldService).seed(entityManager);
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
  const sign = signs.find((subject) => subject.name === name);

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

describe(AstrologyService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [AstrologyService, ElementService, KabbalahWorldService],
    });
    astrologyService = database.module.get(AstrologyService);
    elementService = database.module.get(ElementService);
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
    it("holds every subject", async () => {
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
      const nodes = await database.repository(AstrologyNode).find();

      expect(
        nodes.map((subject) => [subject.name, subject.rank]).toSorted(),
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
        .findOneByOrFail({ name: "Saturn" });

      const monday = await database
        .repository(Weekday)
        .findOneByOrFail({ name: "Monday" });
      const fixed = await database
        .repository(Modality)
        .findOneByOrFail({ name: "Fixed" });
      const quincunx = await database
        .repository(AstrologyAspect)
        .findOneByOrFail({ name: "Quincunx" });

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
        .repository(AstrologySign)
        .update({ name: "Aries" }, { emoji: "🦁" });
      await seedAstrology();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(
        database
          .repository(Weekday)
          .findOneOrFail({
            relations: { planet: true },
            where: { name: "Monday" },
          })
          .then(({ planet }) => planet.name),
      ).resolves.toBe("Moon");
      await expect(
        database.repository(Modality).findOneByOrFail({ name: "Fixed" }),
      ).resolves.toMatchObject({ chemical: "Salt" });
      await expect(
        database
          .repository(AstrologyAspect)
          .findOneByOrFail({ name: "Quincunx" }),
      ).resolves.toMatchObject({
        fractionDenominator: 12,
        fractionNumerator: 5,
      });
      await expect(
        findSubjectNamed(database, "astrology-sign", "Aries"),
      ).resolves.toMatchObject({
        emoji: "♈️",
      });
    });
  });

  describe("signs", () => {
    it.each(SIGN_LINKS)(
      "links %s to its modality %s and polarity %s",
      async (name, modality, polarity) => {
        const sign = signNamed(await loadSigns(), name);

        expect(sign.modality?.name).toBe(modality);
        expect(sign.polarity?.name).toBe(polarity);
      },
    );

    it("links the 48 dignities of the twelve signs to planets", async () => {
      const signs = await loadSigns();
      let checkedCells = 0;

      for (const [name, domicile, exaltation, detriment, fall] of DIGNITIES) {
        const sign = signNamed(signs, name);

        expect([
          sign.domicilePlanet?.name,
          sign.exaltationPlanet?.name,
          sign.detrimentPlanet?.name,
          sign.fallPlanet?.name,
        ]).toStrictEqual([domicile, exaltation, detriment, fall]);

        checkedCells += 4;
      }

      expect(checkedCells).toBe(48);
    });

    it("keeps Gemini's exaltation, Sagittarius and the outer planets as given", async () => {
      const signs = await loadSigns();

      expect(signNamed(signs, "Gemini").exaltationPlanet?.name).toBe("Mercury");
      expect(signNamed(signs, "Sagittarius").fallPlanet?.name).toBe("Mercury");
      expect(signNamed(signs, "Aquarius").exaltationPlanet?.name).toBe("Pluto");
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
      expect(sign).toMatchObject({
        emoji: "⛎",
        rank: 13,
        symbol: "⛎︎",
      });
      expect(sign.note).toContain("thirteenth constellation");
    });

    it("stores Aries with its emoji, symbol and note", async () => {
      const aries = signNamed(await loadSigns(), "Aries");

      expect(aries).toMatchObject({
        emoji: "♈️",
        note: "Aries is described as brave, powerful, direct, independent, innocent, assertive and fearless.",
        slug: "aries",
        symbol: "♈︎",
      });
      expect(aries.emoji).toHaveLength(2);
      expect(aries.symbol).toHaveLength(2);
    });
  });

  describe("polarities and modalities", () => {
    it("maps the workbook's Active to Positive and Passive to Negative", async () => {
      const polarities = await database.repository(Polarity).find();

      expect(
        polarities
          .map((subject) => [subject.name, subject.rank, subject.emoji])
          .toSorted(),
      ).toStrictEqual([
        ["Negative", 0, "➖"],
        ["Positive", 1, "➕"],
      ]);
      expect(
        polarities.find((subject) => subject.name === "Positive")?.note,
      ).toContain("turns its energy outward");
    });

    it("stores each modality's chemical and symbol", async () => {
      const modalities = await database.repository(Modality).find();

      expect(
        modalities
          .map(({ chemical, name, symbol }) => [name, chemical, symbol])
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
        relations: { planet: true },
        where: { name },
      });

      expect(weekday.planet.name).toBe(planet);
    });

    it("keeps the subjects.py order, with Monday first", async () => {
      const monday = await findSubjectNamed(database, "weekday", "Monday");
      const sunday = await findSubjectNamed(database, "weekday", "Sunday");

      expect([
        monday.rank,
        sunday.rank,
        monday.emoji,
        sunday.note,
      ]).toStrictEqual([
        1,
        7,
        "🌛",
        "The day of the Sun, tied to vitality, rest and renewal.",
      ]);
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
            where: { name },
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
          .findOneByOrFail({ name: "Quincunx" }),
      ).resolves.toMatchObject({
        angle: 150,
        fractionDenominator: 12,
        fractionNumerator: 5,
      });
    });

    it("numbers the 18 aspects 1 to 18, dropping the duplicate Tredecile", async () => {
      const aspects = await database.repository(AstrologyAspect).find();

      expect(
        aspects.map(({ rank }) => rank).toSorted((left, right) => left - right),
      ).toStrictEqual(Array.from({ length: 18 }, (_, index) => index + 1));
    });

    it("rejects an angle of a full circle and a zero denominator", async () => {
      const aspectClass = await database
        .repository(AspectClass)
        .findOneByOrFail({ name: "Major" });
      const insert = async (
        angle: number,
        denominator: number,
      ): Promise<unknown> =>
        database.repository(AstrologyAspect).insert({
          angle,
          aspectClass,
          emoji: "🧪",
          fractionDenominator: denominator,
          fractionNumerator: 1,
          name: "Extra",
          rank: 99,
          slug: "extra",
        });

      await expect(insert(360, 1)).rejects.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
      await expect(insert(60, 0)).rejects.toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });
  });

  describe("symbolic columns", () => {
    it("stores a planet, an asteroid, a house and an aspect with their symbols", async () => {
      const vesta = await findSubjectNamed(
        database,
        "astrology-asteroid",
        "Vesta",
      );
      const pluto = await findSubjectNamed(
        database,
        "astrology-planet",
        "Pluto",
      );
      const firstHouse = await findSubjectNamed(
        database,
        "astrology-house",
        "First House (Ascendant)",
      );
      const semisextile = await findSubjectNamed(
        database,
        "astrology-aspect",
        "Semisextile",
      );
      const septile = await findSubjectNamed(
        database,
        "astrology-aspect",
        "Septile",
      );

      expect(vesta).toMatchObject({ emoji: "🐦‍🔥", symbol: "⚶" });
      expect(pluto).toMatchObject({
        emoji: "🌋",
        symbol: "♇",
      });
      expect(firstHouse).toMatchObject({
        emoji: "🪪",
        note: "The First House governs self, identity, consciousness, ego, our focus and appearance.",
      });
      expect(semisextile).toMatchObject({
        emoji: "🕐",
        symbol: "⚺",
      });
      expect(semisextile.note).toContain("30 degrees");
      expect(septile).toMatchObject({ emoji: "🕑7️⃣", symbol: "S" });
    });

    it("leaves the workbook's Rising and Falling points out", async () => {
      await expect(
        database.repository(AstrologyHouse).countBy({ name: "Rising" }),
      ).resolves.toBe(0);
    });
  });

  describe("constraints", () => {
    it("refuses to delete a planet a sign links to", async () => {
      await expect(
        database.dataSource.query(
          `DELETE FROM "${SCHEMA_NAME}"."astrology_planets"`,
        ),
      ).rejects.toMatchObject({ code: RESTRICT_VIOLATION_CODE });
    });

    it("deletes a row, and seeding restores it", async () => {
      const northNode = await findSubjectNamed(
        database,
        "astrology-node",
        "North Node",
      );

      await database.repository(AstrologyNode).delete({ id: northNode.id });

      await expect(database.repository(AstrologyNode).count()).resolves.toBe(1);

      await seedAstrology();

      await expect(database.repository(AstrologyNode).count()).resolves.toBe(2);
    });
  });
});
