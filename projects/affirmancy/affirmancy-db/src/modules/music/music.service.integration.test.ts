import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { HandService } from "../body/modules/hand/hand.service";
import { ElementService } from "../element/element.service";
import { KabbalahService } from "../kabbalah/kabbalah.service";

import { GuidonianHandPositionSyllable } from "./modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entity";
import { GuidonianHandPosition } from "./modules/guidonian-hand-position/guidonian-hand-position.entity";
import { Hexachord } from "./modules/hexachord/hexachord.entity";
import { Pitch } from "./modules/pitch/pitch.entity";
import { MusicService } from "./music.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const CHECK_VIOLATION_CODE = "23514";

let database: DatabaseTestingModule;

async function failureOf(statement: string): Promise<unknown> {
  return database.dataSource.query(statement).then(
    () => "no error",
    (error: unknown) => error,
  );
}

async function pitchNamed(name: string): Promise<Pitch> {
  return database.repository(Pitch).findOneByOrFail({ name });
}

/** Seeds every module the music tables read, then the music tables. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(ElementService).seed(entityManager);
      await database.module.get(AstrologyService).seed(entityManager);
      await database.module.get(KabbalahService).seed(entityManager);
      await database.module.get(HandService).seed(entityManager);
      await database.module.get(MusicService).seed(entityManager);
    },
  );
}

/** The syllable names a position takes, by hexachord name. */
async function syllablesOf(
  positionName: string,
): Promise<Record<string, string>> {
  const rows = await database.repository(GuidonianHandPositionSyllable).find({
    relations: {
      guidonianHandPosition: true,
      hexachord: true,
      solfeggio: true,
    },
    where: { guidonianHandPosition: { name: positionName } },
  });

  return Object.fromEntries(
    rows.map(({ hexachord, solfeggio }) => [hexachord.name, solfeggio.name]),
  );
}

describe(MusicService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        AstrologyService,
        ElementService,
        HandService,
        KabbalahService,
        MusicService,
      ],
    });
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("seeding", () => {
    it("holds 88 pitches, 3 hexachords and the 4 verified positions", async () => {
      await expect(database.repository(Pitch).count()).resolves.toBe(88);
      await expect(database.repository(Hexachord).count()).resolves.toBe(3);
      await expect(
        database.repository(GuidonianHandPosition).count(),
      ).resolves.toBe(4);
    });

    it("seeds twice and leaves every row identical", async () => {
      const snapshot = async (): Promise<unknown[][]> =>
        Promise.all(
          [
            "pitches",
            "hexachords",
            "guidonian_hand_positions",
            "guidonian_hand_position_syllables",
          ].map(async (tableName) => {
            const rows: unknown[] = await database.dataSource.query(
              `SELECT * FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
            );

            return rows;
          }),
        );
      const before = await snapshot();

      await seedAll();

      await expect(snapshot()).resolves.toStrictEqual(before);
    });
  });

  describe("the pitches", () => {
    it.each([
      ["A4", 440],
      ["C4", 261.6256],
      ["A0", 27.5],
      ["C8", 4186.009],
    ])("tunes %s to %f hertz", async (name, frequencyHertz) => {
      await expect(pitchNamed(name)).resolves.toMatchObject({
        frequencyHertz,
      });
    });

    it("stores every frequency as the formula gives it, to four decimals", async () => {
      const rows: { exact: string; stored: string }[] =
        await database.dataSource.query(
          `SELECT round((440 * power(2, (midi_note_number - 69) / 12.0))::numeric, 4) AS exact, frequency_hertz AS stored FROM "${SCHEMA_NAME}"."pitches"`,
        );

      expect(
        rows.filter(
          ({ exact, stored }) =>
            Math.abs(Number(exact) - Number(stored)) > 0.0001,
        ),
      ).toStrictEqual([]);
    });

    it("has one row per MIDI note number from 21 to 108, ranked in order", async () => {
      const pitches = await database
        .repository(Pitch)
        .find({ order: { midiNoteNumber: "ASC" } });

      expect(pitches.map(({ midiNoteNumber }) => midiNoteNumber)).toStrictEqual(
        Array.from({ length: 88 }, (_unused, index) => index + 21),
      );
      expect(pitches.map(({ rank }) => rank)).toStrictEqual(
        Array.from({ length: 88 }, (_unused, index) => index + 1),
      );
    });

    it("spells a black key both ways and a natural once", async () => {
      await expect(pitchNamed("C♯4/D♭4")).resolves.toMatchObject({
        flatName: "D♭4",
        letter: "C",
        midiNoteNumber: 61,
        octave: 4,
        pitchClass: 1,
        sharpName: "C♯4",
        slug: "c-sharp-4",
        symbol: "♯",
      });
      await expect(pitchNamed("C4")).resolves.toMatchObject({
        flatName: "C4",
        sharpName: "C4",
        slug: "c4",
        symbol: null,
      });
    });

    it("rejects a MIDI note number outside the piano, a wrong pitch class and an inconsistent row", async () => {
      const pitch = await pitchNamed("C4");

      for (const assignment of [
        "midi_note_number = 20",
        "midi_note_number = 109",
        "pitch_class = 12",
        "pitch_class = 3",
        "octave = 10",
        "letter = 'H'",
      ]) {
        await expect(
          failureOf(
            `UPDATE "${SCHEMA_NAME}"."pitches" SET ${assignment} WHERE id = '${pitch.id}'`,
          ),
        ).resolves.toMatchObject({
          driverError: { code: CHECK_VIOLATION_CODE },
        });
      }
    });

    it("rejects a second pitch with the same MIDI note number", async () => {
      await expect(
        database
          .repository(Pitch)
          .update({ name: "C4" }, { midiNoteNumber: 69 }),
      ).rejects.toMatchObject({
        driverError: {
          code: expect.stringMatching(/^23(505|514)$/u) as string,
        },
      });
      expect(UNIQUE_VIOLATION_CODE).toBe("23505");
    });
  });

  describe("the hexachords", () => {
    it("starts the Natural on C, the Hard on G and the Soft on F", async () => {
      const hexachords = await database
        .repository(Hexachord)
        .find({ order: { rank: "ASC" } });

      expect(
        hexachords.map(({ name, startingLetter, traditionalName }) => [
          name,
          startingLetter,
          traditionalName,
        ]),
      ).toStrictEqual([
        ["Natural Hexachord", "C", "naturale"],
        ["Hard Hexachord", "G", "durum"],
        ["Soft Hexachord", "F", "molle"],
      ]);
    });
  });

  describe("the Guidonian hand positions", () => {
    it("links every position to an existing pitch and a hand phalanx", async () => {
      const positions = await database.repository(GuidonianHandPosition).find({
        order: { position: "ASC" },
        relations: { alternatePitch: true, handPhalanx: true, pitch: true },
      });

      expect(
        positions.map(({ handPhalanx, noteName, pitch }) => [
          noteName,
          pitch.name,
          pitch.midiNoteNumber,
          handPhalanx.name,
        ]),
      ).toStrictEqual([
        ["Gamma ut", "G2", 43, "First Thumb Phalanx"],
        ["A re", "A2", 45, "Second Thumb Phalanx"],
        ["B mi", "B2", 47, "Third Thumb Phalanx"],
        ["C fa ut", "C3", 48, "Third Pointer Phalanx"],
      ]);
      expect(
        positions.every(({ alternatePitch }) => alternatePitch === null),
      ).toBe(true);
    });

    it("gives each position the syllable the interval from the hexachord's start asks for", async () => {
      await expect(syllablesOf("Gamma Ut")).resolves.toStrictEqual({
        "Hard Hexachord": "Do",
      });
      await expect(syllablesOf("A Re")).resolves.toStrictEqual({
        "Hard Hexachord": "Re",
      });
      await expect(syllablesOf("B Mi")).resolves.toStrictEqual({
        "Hard Hexachord": "Mi",
      });
      await expect(syllablesOf("C Fa Ut")).resolves.toStrictEqual({
        "Hard Hexachord": "Fa",
        "Natural Hexachord": "Do",
      });
    });

    it("rejects a second syllable for a position in one hexachord", async () => {
      const row = await database
        .repository(GuidonianHandPositionSyllable)
        .findOneOrFail({
          relations: {
            guidonianHandPosition: true,
            hexachord: true,
            solfeggio: true,
          },
          where: { guidonianHandPosition: { name: "C Fa Ut" } },
        });

      await expect(
        database.repository(GuidonianHandPositionSyllable).insert({
          guidonianHandPosition: row.guidonianHandPosition,
          hexachord: row.hexachord,
          solfeggio: row.solfeggio,
        }),
      ).rejects.toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
    });
  });
});
