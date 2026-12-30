import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  CHECK_VIOLATION_CODE,
  findSubjectNamed,
  rowIdNamed,
  seedServices,
  snapshotTables,
  startAffirmancyDatabase,
} from "../../../../../../../../../testing/affirmancy-database.fixture";
import { ElementService } from "../../../element/element.service";
import { KabbalahWorldService } from "../../../kabbalah/modules/kabbalah-world/kabbalah-world.service";
import { SolfeggioService } from "../../../music/modules/solfeggio/solfeggio.service";

import { Chakra } from "./chakra.entities";
import { ChakraService } from "./chakra.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const TABLE_NAMES = ["chakras"];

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

/** Runs the seeds the chakras read, then the chakras, as the CLI does. */
async function seedAll(): Promise<void> {
  await seedServices(database, [
    KabbalahWorldService,
    ElementService,
    SolfeggioService,
    ChakraService,
  ]);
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
    it("holds every chakra", async () => {
      await expect(database.repository(Chakra).count()).resolves.toBe(7);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables(database, TABLE_NAMES);

      await seedAll();

      await expect(
        snapshotTables(database, TABLE_NAMES),
      ).resolves.toStrictEqual(before);
    });

    it("repairs drift in a chakra's columns, keeping every row", async () => {
      const before = await snapshotTables(database, TABLE_NAMES, "id");
      const root = await database
        .repository(Chakra)
        .findOneByOrFail({ name: "Root Chakra (Muladhara)" });

      await database
        .repository(Chakra)
        .update({ id: root.id }, { petals: 5, syllable: null });
      await seedAll();

      await expect(
        snapshotTables(database, TABLE_NAMES, "id"),
      ).resolves.toStrictEqual(before);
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
        database.repository(Chakra).update(
          {
            id: await rowIdNamed(
              database,
              "chakras",
              "Root Chakra (Muladhara)",
            ),
          },
          { petals: 0 },
        ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });
  });
});
