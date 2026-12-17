import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AstrologyService } from "../../src/modules/subject/modules/subject/modules/astrology/astrology.service";
import { HandService } from "../../src/modules/subject/modules/subject/modules/body/modules/hand/hand.service";
import { ElementService } from "../../src/modules/subject/modules/subject/modules/element/element.service";
import { KabbalahWorldService } from "../../src/modules/subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.service";
import { GuidonianHandPositionSyllable } from "../../src/modules/subject/modules/subject/modules/music/modules/guidonian-hand-position-syllable/guidonian-hand-position-syllable.entities";
import { GuidonianHandPosition } from "../../src/modules/subject/modules/subject/modules/music/modules/guidonian-hand-position/guidonian-hand-position.entities";
import { Hexachord } from "../../src/modules/subject/modules/subject/modules/music/modules/hexachord/hexachord.entities";
import { Pitch } from "../../src/modules/subject/modules/subject/modules/music/modules/pitch/pitch.entities";
import { PitchService } from "../../src/modules/subject/modules/subject/modules/music/modules/pitch/pitch.service";
import { SolfeggioService } from "../../src/modules/subject/modules/subject/modules/music/modules/solfeggio/solfeggio.service";
import { MusicService } from "../../src/modules/subject/modules/subject/modules/music/music.service";
import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../affirmancy-database.fixture";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

/** The syllable words of a medieval note name; the letters are skipped. */
const SYLLABLE_WORDS: ReadonlySet<string> = new Set([
  "fa",
  "la",
  "mi",
  "re",
  "sol",
  "ut",
]);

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
      await database.module.get(KabbalahWorldService).seed(entityManager);
      await database.module.get(ElementService).seed(entityManager);
      await database.module.get(AstrologyService).seed(entityManager);
      await database.module.get(SolfeggioService).seed(entityManager);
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
        KabbalahWorldService,
        MusicService,
        PitchService,
        SolfeggioService,
      ],
    });
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("seeding", () => {
    it("holds 128 pitches, 3 hexachords and the 20 positions", async () => {
      await expect(database.repository(Pitch).count()).resolves.toBe(128);
      await expect(database.repository(Hexachord).count()).resolves.toBe(3);
      await expect(
        database.repository(GuidonianHandPosition).count(),
      ).resolves.toBe(20);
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
      ["C-1", 8.1758],
      ["G9", 12_543.854],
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

    it("has one row per MIDI note number from 0 to 127, ranked in order", async () => {
      const pitches = await database
        .repository(Pitch)
        .find({ order: { midiNoteNumber: "ASC" } });

      expect(pitches.map(({ midiNoteNumber }) => midiNoteNumber)).toStrictEqual(
        Array.from({ length: 128 }, (_unused, index) => index),
      );
      expect(pitches.map(({ rank }) => rank)).toStrictEqual(
        Array.from({ length: 128 }, (_unused, index) => index + 1),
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

    it("rejects a MIDI note number outside the MIDI range, a wrong pitch class and an inconsistent row", async () => {
      const pitch = await pitchNamed("C4");

      for (const assignment of [
        "midi_note_number = -1",
        "midi_note_number = 128",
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
        ["D sol re", "D3", 50, "Third Middle Phalanx"],
        ["E la mi", "E3", 52, "Third Ring Phalanx"],
        ["F fa ut", "F3", 53, "Third Pinky Phalanx"],
        ["G sol re ut", "G3", 55, "Second Pinky Phalanx"],
        ["a la mi re", "A3", 57, "First Pinky Phalanx"],
        ["b fa b mi", "B3", 59, "First Ring Phalanx"],
        ["c sol fa ut", "C4", 60, "First Middle Phalanx"],
        ["d la sol re", "D4", 62, "First Pointer Phalanx"],
        ["e la mi", "E4", 64, "Second Pointer Phalanx"],
        ["f fa ut", "F4", 65, "Second Ring Phalanx"],
        ["g sol re ut", "G4", 67, "Second Pinky Phalanx"],
        ["aa la mi re", "A4", 69, "Third Ring Phalanx"],
        ["bb fa bb mi", "B4", 71, "Third Middle Phalanx"],
        ["cc sol fa", "C5", 72, "Second Middle Phalanx"],
        ["dd la sol", "D5", 74, "Second Middle Phalanx"],
        ["ee la", "E5", 76, "Second Middle Phalanx"],
      ]);
      expect(
        positions
          .filter(({ alternatePitch }) => alternatePitch !== null)
          .map(({ alternatePitch, noteName }) => [
            noteName,
            alternatePitch?.name,
          ]),
      ).toStrictEqual([
        ["b fa b mi", "A♯3/B♭3"],
        ["bb fa bb mi", "A♯4/B♭4"],
      ]);
    });

    it("gives each position the syllables its medieval name lists, Ut being Do", async () => {
      const positions = await database
        .repository(GuidonianHandPosition)
        .find({ order: { position: "ASC" } });

      for (const { name, noteName } of positions) {
        const listed = noteName
          .split(" ")
          .slice(1)
          .filter((word) => SYLLABLE_WORDS.has(word));
        const stored = Object.values(await syllablesOf(name)).map((syllable) =>
          syllable.toLowerCase() === "do" ? "ut" : syllable.toLowerCase(),
        );

        expect(new Set(stored)).toStrictEqual(new Set(listed));
      }
    });

    it("gives each position the syllable the interval from the hexachord's start asks for", async () => {
      await expect(syllablesOf("Gamma Ut")).resolves.toStrictEqual({
        "Hard Hexachord": "Do",
      });
      await expect(syllablesOf("C Fa Ut")).resolves.toStrictEqual({
        "Hard Hexachord": "Fa",
        "Natural Hexachord": "Do",
      });
      await expect(syllablesOf("Superacute E La")).resolves.toStrictEqual({
        "Hard Hexachord": "La",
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
