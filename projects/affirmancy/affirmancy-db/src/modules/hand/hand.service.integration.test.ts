import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { AstrologyPlanet } from "../astrology/modules/astrology-planet/astrology-planet.entity";
import { ElementService } from "../element/element.service";
import { Subject } from "../subject/modules/subject/subject.entity";
import { SubjectService } from "../subject/subject.service";

import { HandService } from "./hand.service";
import { HandFinger } from "./modules/hand-finger/hand-finger.entity";
import { HandPhalanx } from "./modules/hand-phalanx/hand-phalanx.entity";
import { HandRegion } from "./modules/hand-region/hand-region.entity";
import { PalmLine } from "./modules/palm-line/palm-line.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const RESTRICT_VIOLATION_CODE = "23001";
const CHECK_VIOLATION_CODE = "23514";

const TABLE_NAMES = [
  "hand_fingers",
  "hand_phalanxes",
  "hand_regions",
  "palm_lines",
  "subjects",
];

const FINGERS = ["Thumb", "Pointer", "Middle", "Ring", "Pinky"] as const;

/** The three-phalanx fingers; the thumb is omitted. */
const PHALANX_FINGERS = ["Pointer", "Middle", "Ring", "Pinky"] as const;

const ORDINALS = ["First", "Second", "Third"] as const;

/** Region, finger, planet and emoji; the Side is the Mount of Luna. */
const REGIONS = [
  ["Thumb Mount", "Thumb", "Venus", "\u{1F44D}"],
  ["Pointer Mount", "Pointer", "Jupiter", "\u{1F449}"],
  ["Middle Mount", "Middle", "Saturn", "\u{1F595}"],
  ["Ring Mount", "Ring", "Sun", "\u{1F48D}"],
  ["Pinky Mount", "Pinky", "Mercury", "\u{1F380}"],
  ["Side", null, "Moon", "\u{1F94B}"],
  ["Palm", null, null, "\u{1FAF4}"],
  ["Back", null, null, "\u{1F91A}"],
] as const;

let database: DatabaseTestingModule;

async function failureOf(statement: string): Promise<unknown> {
  return database.dataSource.query(statement).then(
    () => "no error",
    (error: unknown) => error,
  );
}

async function phalanxId(name: string): Promise<string> {
  const phalanx = await phalanxNamed(name);

  return phalanx.id;
}

async function phalanxNamed(name: string): Promise<HandPhalanx> {
  return database.repository(HandPhalanx).findOneOrFail({
    relations: { finger: true, subject: true },
    where: { subject: { name } },
  });
}

async function regionId(name: string): Promise<string> {
  const region = await regionNamed(name);

  return region.id;
}

async function regionNamed(name: string): Promise<HandRegion> {
  return database.repository(HandRegion).findOneOrFail({
    relations: { finger: true, planet: { subject: true }, subject: true },
    where: { subject: { name } },
  });
}

/** Seeds the categories, elements, astrology and the hand tables, as the seed command does. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(SubjectService).seed(entityManager);
      await database.module.get(ElementService).seed(entityManager);
      await database.module.get(AstrologyService).seed(entityManager);
      await database.module.get(HandService).seed(entityManager);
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

describe(HandService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [AstrologyService, ElementService, HandService],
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
    it("holds the fingers, 8 regions, 12 phalanges and 2 palm lines", async () => {
      await expect(database.repository(HandFinger).count()).resolves.toBe(5);
      await expect(database.repository(HandRegion).count()).resolves.toBe(8);
      await expect(database.repository(HandPhalanx).count()).resolves.toBe(12);
      await expect(database.repository(PalmLine).count()).resolves.toBe(2);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await seedAll();

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs a wrong planet and a missing emoji, keeping every row", async () => {
      const before = await snapshotTables("id");
      const mars = await database
        .repository(AstrologyPlanet)
        .findOneByOrFail({ subject: { name: "Mars" } });
      await database
        .repository(HandRegion)
        .update({ id: await regionId("Side") }, { planet: mars });
      await database
        .repository(Subject)
        .update({ name: "Palm" }, { emoji: null });
      await seedAll();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(regionNamed("Side")).resolves.toMatchObject({
        planet: { subject: { name: "Moon" } },
      });
      await expect(regionNamed("Palm")).resolves.toMatchObject({
        subject: { emoji: "\u{1FAF4}" },
      });
    });
  });

  describe("the fingers", () => {
    it("holds the thumb and the four fingers", async () => {
      const fingers = await database.repository(HandFinger).find();

      expect(fingers.map(({ name }) => name).toSorted()).toStrictEqual(
        [...FINGERS].toSorted(),
      );
    });
  });

  describe("the regions", () => {
    it.each(REGIONS.map((region, index) => [index + 1, ...region] as const))(
      "region %i (%s) links finger %s and planet %s, with its emoji",
      async (order, name, fingerName, planetName, emoji) => {
        const region = await regionNamed(name);

        expect(region.finger?.name ?? null).toBe(fingerName);
        expect(region.planet?.subject.name ?? null).toBe(planetName);
        expect(region.subject).toMatchObject({
          emoji,
          link: null,
          meaning: null,
          order,
          symbol: null,
        });
      },
    );

    it("puts the Side, the outer edge opposite the thumb, under the Moon with no finger", async () => {
      await expect(regionNamed("Side")).resolves.toMatchObject({
        finger: null,
        planet: { subject: { name: "Moon" } },
      });
    });

    it("gives the Palm and the Back neither finger nor planet", async () => {
      await expect(regionNamed("Palm")).resolves.toMatchObject({
        finger: null,
        planet: null,
      });
      await expect(regionNamed("Back")).resolves.toMatchObject({
        finger: null,
        planet: null,
      });
    });

    it("gives exactly the five mounts a finger, each with a planet", async () => {
      const regions = await database.repository(HandRegion).find({
        relations: { finger: true, planet: true, subject: true },
      });
      const mounts = regions.filter(({ finger }) => finger !== null);

      expect(
        mounts.map(({ subject }) => subject.name).toSorted(),
      ).toStrictEqual([
        "Middle Mount",
        "Pinky Mount",
        "Pointer Mount",
        "Ring Mount",
        "Thumb Mount",
      ]);
      expect(mounts.every(({ planet }) => planet !== null)).toBe(true);
    });
  });

  describe("the phalanges", () => {
    it.each(
      PHALANX_FINGERS.flatMap((finger, fingerIndex) =>
        ORDINALS.map(
          (ordinal, ordinalIndex) =>
            [
              `${ordinal} ${finger} Phalanx`,
              finger,
              ordinalIndex + 1,
              fingerIndex * 3 + ordinalIndex + 1,
            ] as const,
        ),
      ),
    )(
      "%s is phalanx %s of the %s, number %i",
      async (name, finger, position, order) => {
        const phalanx = await phalanxNamed(name);

        expect(phalanx.finger.name).toBe(finger);
        expect(phalanx.position).toBe(position);
        expect(phalanx.subject).toMatchObject({
          emoji: null,
          link: null,
          meaning: null,
          order,
          symbol: null,
        });
      },
    );

    it("omits the thumb, which has two phalanges, so no phalanx row names it", async () => {
      await expect(
        database.repository(HandPhalanx).countBy({ finger: { name: "Thumb" } }),
      ).resolves.toBe(0);
    });
  });

  describe("the palm lines", () => {
    it("holds the Life Line and the Love Line without emoji", async () => {
      const lines = await database
        .repository(PalmLine)
        .find({ relations: { subject: true } });

      expect(
        lines
          .map(({ subject }) => [subject.order, subject.name, subject.emoji])
          .toSorted(),
      ).toStrictEqual([
        [1, "Life Line", null],
        [2, "Love Line", null],
      ]);
    });
  });

  describe("the constraints", () => {
    it("rejects a phalanx position of 0 or 4", async () => {
      const phalanx = await phalanxNamed("First Ring Phalanx");

      for (const position of [0, 4]) {
        await expect(
          failureOf(
            `UPDATE "${SCHEMA_NAME}"."hand_phalanxes" SET position = ${position} WHERE id = '${phalanx.id}'`,
          ),
        ).resolves.toMatchObject({
          driverError: { code: CHECK_VIOLATION_CODE },
        });
      }
    });

    it("rejects a second phalanx at the same position of a finger", async () => {
      await expect(
        database
          .repository(HandPhalanx)
          .update(
            { id: await phalanxId("Second Ring Phalanx") },
            { position: 1 },
          ),
      ).rejects.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
    });

    it("rejects two regions on one finger or one planet", async () => {
      const thumbMount = await regionNamed("Thumb Mount");

      await expect(
        database
          .repository(HandRegion)
          .update(
            { id: await regionId("Pointer Mount") },
            { finger: thumbMount.finger },
          ),
      ).rejects.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
      await expect(
        database
          .repository(HandRegion)
          .update(
            { id: await regionId("Pointer Mount") },
            { planet: thumbMount.planet },
          ),
      ).rejects.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
    });

    it("refuses to delete a finger or a planet a row uses", async () => {
      const thumbMount = await regionNamed("Thumb Mount");

      await expect(
        database
          .repository(HandFinger)
          .delete({ id: thumbMount.finger?.id ?? "" }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
      await expect(
        database
          .repository(AstrologyPlanet)
          .delete({ id: thumbMount.planet?.id ?? "" }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
    });
  });

  describe("typed rows", () => {
    it("deletes a typed row with its subject, and seeding restores it", async () => {
      const back = await regionNamed("Back");

      await database.repository(Subject).delete({ id: back.subject.id });

      await expect(database.repository(HandRegion).count()).resolves.toBe(7);

      await seedAll();

      await expect(database.repository(HandRegion).count()).resolves.toBe(8);
    });
  });
});
