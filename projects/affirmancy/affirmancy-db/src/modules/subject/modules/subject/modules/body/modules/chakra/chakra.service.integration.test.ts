import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  findSubjectNamed,
  startAffirmancyDatabase,
} from "../../../../../../../../../testing/affirmancy-database.fixture";
import { ElementService } from "../../../element/element.service";
import { KabbalahWorldService } from "../../../kabbalah/modules/kabbalah-world/kabbalah-world.service";
import { SolfeggioService } from "../../../music/modules/solfeggio/solfeggio.service";

import { Chakra } from "./chakra.entities";
import { ChakraService } from "./chakra.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const CHECK_VIOLATION_CODE = "23514";

const TABLE_NAME = "chakras";

/** Chakra, syllable, petals, color, element and Solfeggio tone. */
const CHAKRAS = [
  ["Root Chakra (Muladhara)", "Lam", 4, "Red", "Earth", "Do"],
  ["Sacral Chakra (Svadhisthana)", "Vam", 6, "Orange", "Water", "Re"],
  ["Solar Plexus Chakra (Manipura)", "Ram", 10, "Yellow", "Fire", "Mi"],
  ["Heart Chakra (Anahata)", "Yam", 12, "Green", "Air", "Fa"],
  ["Throat Chakra (Vishuddha)", "Ham", 16, "Blue", "Space", "Sol"],
  ["Third Eye Chakra (Ajna)", "Om", 2, "Purple", "Energy", "La"],
  ["Crown Chakra (Sahasrara)", null, 1000, "White", "Time", "Ti"],
] as const;

let database: DatabaseTestingModule;

/** The ids of the rows a statement of the form `SELECT id ...` selects. */
async function idOf(table: string, name: string): Promise<string> {
  const rows: { id: string }[] = await database.dataSource.query(
    `SELECT id FROM "${SCHEMA_NAME}"."${table}" WHERE name = '${name}'`,
  );

  return rows[0]?.id ?? "";
}

/** Runs the seeds the chakras read, then the chakras, as the CLI does. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(KabbalahWorldService).seed(entityManager);
      await database.module.get(ElementService).seed(entityManager);
      await database.module.get(SolfeggioService).seed(entityManager);
      await database.module.get(ChakraService).seed(entityManager);
    },
  );
}

/** Every row of the table, so two snapshots can be compared. */
async function snapshotTable(columns = "*"): Promise<unknown[]> {
  return database.dataSource.query(
    `SELECT ${columns} FROM "${SCHEMA_NAME}"."${TABLE_NAME}" ORDER BY id`,
  );
}

describe(ChakraService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        ChakraService,
        ElementService,
        KabbalahWorldService,
        SolfeggioService,
      ],
    });
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("seeding", () => {
    it("names the table in plural snake case and holds every chakra", async () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => tableName === TABLE_NAME);

      expect(tableNames).toStrictEqual([TABLE_NAME]);
      await expect(database.repository(Chakra).count()).resolves.toBe(7);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTable();

      await seedAll();

      await expect(snapshotTable()).resolves.toStrictEqual(before);
    });

    it("repairs drift in a chakra's columns, keeping every row", async () => {
      const before = await snapshotTable("id");
      const root = await database
        .repository(Chakra)
        .findOneByOrFail({ name: "Root Chakra (Muladhara)" });

      await database
        .repository(Chakra)
        .update({ id: root.id }, { petals: 5, syllable: null });
      await seedAll();

      await expect(snapshotTable("id")).resolves.toStrictEqual(before);
      await expect(
        database.repository(Chakra).findOneByOrFail({ id: root.id }),
      ).resolves.toMatchObject({ petals: 4, syllable: "Lam" });
    });
  });

  describe("the chakras", () => {
    it.each(CHAKRAS)(
      "gives %s the syllable %s, %s petals, color %s, element %s and tone %s",
      async (name, syllable, petals, color, element, tone) => {
        const chakra = await database.repository(Chakra).findOneOrFail({
          relations: {
            color: true,
            element: true,
            solfeggio: true,
          },
          where: { name },
        });

        expect([
          chakra.syllable,
          chakra.petals,
          chakra.color.name,
          chakra.element.name,
          chakra.solfeggio.name,
        ]).toStrictEqual([syllable, petals, color, element, tone]);
      },
    );

    it("keeps the Throat chakra's emoji and note", async () => {
      await expect(
        findSubjectNamed(database, "chakra", "Throat Chakra (Vishuddha)"),
      ).resolves.toMatchObject({
        emoji: "🗣️",
        note: "The fifth chakra, at the throat, associated with communication, self-expression and truth.",
      });
    });

    it("rejects zero petals", async () => {
      await expect(
        database
          .repository(Chakra)
          .update(
            { id: await idOf("chakras", "Root Chakra (Muladhara)") },
            { petals: 0 },
          ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });
  });
});
