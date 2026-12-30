import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  findSubjectNamed,
  rowIdNamed,
  seedServices,
  snapshotTables,
  startAffirmancyDatabase,
} from "../../../../../../../testing/affirmancy-database.fixture";

import { RuneAett } from "./modules/rune-aett/rune-aett.entities";
import { Rune } from "./modules/rune/rune.entities";
import { RuneService } from "./rune.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const TABLE_NAMES = ["rune_aetts", "runes"];

/** Rune, glyph, letter and aett. */
const RUNES = [
  ["Fehu (Wealth)", "ᚠ", "F", "First"],
  ["Uruz (Strength)", "ᚢ", "U", "First"],
  ["Thurisaz (Protection)", "ᚦ", "Th", "First"],
  ["Ansuz (Wisdom)", "ᚨ", "A", "First"],
  ["Raidho (Journey)", "ᚱ", "R", "First"],
  ["Kenaz (Knowledge)", "ᚲ", "K", "First"],
  ["Gebo (Partnership)", "ᚷ", "G", "First"],
  ["Wunjo (Joy)", "ᚹ", "W", "First"],
  ["Hagalaz (Transformation)", "ᚺ", "H", "Second"],
  ["Nauthiz (Need)", "ᚾ", "N", "Second"],
  ["Isa (Stillness)", "ᛁ", "I", "Second"],
  ["Jera (Harvest)", "ᛃ", "J/Y", "Second"],
  ["Eihwaz (Connection)", "ᛇ", "Ei", "Second"],
  ["Perth (Mystery)", "ᛈ", "P", "Second"],
  ["Algiz (Protection)", "ᛉ", "Z", "Second"],
  ["Sowilo (Success)", "ᛊ", "S", "Second"],
  ["Tiwaz (Victory)", "ᛏ", "T", "Third"],
  ["Berkano (Growth)", "ᛒ", "B", "Third"],
  ["Ehwaz (Movement)", "ᛖ", "E", "Third"],
  ["Mannaz (Humanity)", "ᛗ", "M", "Third"],
  ["Laguz (Flow)", "ᛚ", "L", "Third"],
  ["Ingwaz (Potential)", "ᛜ", "Ng", "Third"],
  ["Dagaz (Breakthrough)", "ᛞ", "D", "Third"],
  ["Othala (Heritage)", "ᛟ", "O", "Third"],
] as const;

const AETT_NAMES = {
  First: "First: Creation (Frey and Freja)",
  Second: "Second: Transformation (Heimdall and Mordgrud)",
  Third: "Third: Divinity (Tyr and Zisa)",
} as const;

let database: DatabaseTestingModule;

/** Runs the seed as the CLI does. */
async function seedAll(): Promise<void> {
  await seedServices(database, [RuneService]);
}

describe(RuneService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [RuneService],
    });
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("seeding", () => {
    it("holds every rune and aett", async () => {
      await expect(database.repository(Rune).count()).resolves.toBe(24);
      await expect(database.repository(RuneAett).count()).resolves.toBe(3);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables(database, TABLE_NAMES);

      await seedAll();

      await expect(
        snapshotTables(database, TABLE_NAMES),
      ).resolves.toStrictEqual(before);
    });

    it("repairs a rune's aett, keeping every row", async () => {
      const before = await snapshotTables(database, TABLE_NAMES, "id");
      const secondAett = await database
        .repository(RuneAett)
        .findOneByOrFail({ name: AETT_NAMES.Second });

      await database
        .repository(Rune)
        .update(
          { id: await rowIdNamed(database, "runes", "Fehu (Wealth)") },
          { aett: secondAett },
        );
      await seedAll();

      await expect(
        snapshotTables(database, TABLE_NAMES, "id"),
      ).resolves.toStrictEqual(before);
      await expect(
        database.repository(Rune).findOneOrFail({
          relations: { aett: true },
          where: { name: "Fehu (Wealth)" },
        }),
      ).resolves.toMatchObject({ aett: { name: AETT_NAMES.First } });
    });
  });

  describe("the runes", () => {
    it.each(RUNES)(
      "gives %s the glyph %s, letter %s and the %s aett",
      async (name, glyph, letter, aett) => {
        const rune = await database.repository(Rune).findOneOrFail({
          relations: { aett: true },
          where: { name },
        });

        expect([rune.symbol, rune.letter, rune.aett.name]).toStrictEqual([
          glyph,
          letter,
          AETT_NAMES[aett],
        ]);
      },
    );

    it("puts eight runes in each aett", async () => {
      for (const aettName of Object.values(AETT_NAMES)) {
        await expect(
          database.repository(Rune).countBy({ aett: { name: aettName } }),
        ).resolves.toBe(8);
      }
    });

    it("keeps the note, and orders Dagaz 23 before Othala 24", async () => {
      await expect(
        findSubjectNamed(database, "rune", "Perth (Mystery)"),
      ).resolves.toMatchObject({
        note: "Perth stands for mystery, fate, secrets, chance and destiny.",
        rank: 14,
      });
      await expect(
        findSubjectNamed(database, "rune", "Dagaz (Breakthrough)"),
      ).resolves.toMatchObject({ rank: 23 });
      await expect(
        findSubjectNamed(database, "rune", "Othala (Heritage)"),
      ).resolves.toMatchObject({
        rank: 24,
      });
    });
  });
});
