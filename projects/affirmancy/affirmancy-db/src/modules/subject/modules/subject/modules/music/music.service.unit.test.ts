import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { restoreRowLookups } from "../../../../../../../testing/row-lookups";
import { statingColumns } from "../../../../../../../testing/stating-columns";
import { DatabaseSeedingService } from "../../../../../database/modules/database-seeding/database-seeding.service";
import { SubjectService } from "../../../../subject.service";

import { GUIDONIAN_HAND_POSITION_SEEDS } from "./modules/guidonian-hand-position/guidonian-hand-position.constants";
import { HEXACHORD_SEEDS } from "./modules/hexachord/hexachord.constants";
import { PitchService } from "./modules/pitch/pitch.service";
import { MusicService } from "./music.service";

import type { EntityManager } from "typeorm";

const moduleOptions = {
  mocks: [SubjectService],
  providers: [PitchService],
};

/** The pitches the pitch service builds. */
const PITCH_SEEDS = new PitchService().buildSeeds();

const NATURAL_LETTERS: readonly string[] = ["C", "D", "E", "F", "G", "A", "B"];

const SYLLABLE_NAMES = ["Do", "Re", "Mi", "Fa", "Sol", "La"] as const;

/** Gamut note names with their MIDI note numbers and syllables. */
const GAMUT_NOTES = [
  ["Gamma ut", 43, ["Do"]],
  ["A re", 45, ["Re"]],
  ["B mi", 47, ["Mi"]],
  ["C fa ut", 48, ["Fa", "Do"]],
  ["D sol re", 50, ["Sol", "Re"]],
  ["E la mi", 52, ["La", "Mi"]],
  ["F fa ut", 53, ["Fa", "Do"]],
  ["G sol re ut", 55, ["Sol", "Re", "Do"]],
  ["a la mi re", 57, ["La", "Mi", "Re"]],
  ["b fa (flat)", 58, ["Fa"]],
  ["b mi (natural)", 59, ["Mi"]],
  ["c sol fa ut", 60, ["Sol", "Fa", "Do"]],
  ["d la sol re", 62, ["La", "Sol", "Re"]],
  ["e la mi", 64, ["La", "Mi"]],
  ["f fa ut", 65, ["Fa", "Do"]],
  ["g sol re ut", 67, ["Sol", "Re", "Do"]],
  ["aa la mi re", 69, ["La", "Mi", "Re"]],
  ["bb fa (flat)", 70, ["Fa"]],
  ["bb mi (natural)", 71, ["Mi"]],
  ["cc sol fa", 72, ["Sol", "Fa"]],
  ["dd la sol", 74, ["La", "Sol"]],
  ["ee la", 76, ["La"]],
] as const;

/** The letter of a MIDI note number, spelled flat where it is a black key (B flat, not A sharp). */
function letterOf(midiNoteNumber: number): string {
  return new PitchService().buildSeed(midiNoteNumber).flatName.slice(0, 1);
}

/** The position of a letter among the natural letters starting from C. */
function naturalLetterIndex(letter: string): number {
  return NATURAL_LETTERS.indexOf(letter);
}

describe(MusicService, () => {
  let service: MusicService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(MusicService, {
      providers: [PitchService, SubjectService, DatabaseSeedingService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MusicService, moduleOptions);

    expect(instance).toBeInstanceOf(MusicService);
  });

  it("names the phalanx a position links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      MusicService,
      moduleOptions,
    );

    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());
    mock(SubjectService).loadSubjects.mockResolvedValue(new Map());
    restoreRowLookups(mock(SubjectService));

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      /There is no seeded row named/u,
    );
  });

  it("seeds 128 pitches, 3 hexachords and the 20 positions", () => {
    expect(PITCH_SEEDS).toHaveLength(128);
    expect(HEXACHORD_SEEDS).toHaveLength(3);
    expect(
      GUIDONIAN_HAND_POSITION_SEEDS.map(({ position }) => position),
    ).toStrictEqual(Array.from({ length: 20 }, (_unused, index) => index + 1));
  });

  it("links every position to a seeded pitch and a hand phalanx", () => {
    const pitchNames = new Set(PITCH_SEEDS.map(({ name }) => name));

    for (const seed of GUIDONIAN_HAND_POSITION_SEEDS) {
      expect(pitchNames.has(seed.pitch)).toBe(true);
      expect(
        seed.alternatePitch === null || pitchNames.has(seed.alternatePitch),
      ).toBe(true);
      expect(seed.handPhalanx).toMatch(/^(First|Second|Third) \w+ Phalanx$/u);
    }
  });

  it("says in every position note that the hand names relative notes, unlike the Solfeggio frequencies", () => {
    for (const { note } of GUIDONIAN_HAND_POSITION_SEEDS) {
      expect(note).toContain("Solfeggio frequencies");
    }
  });

  it("gives each position the MIDI note number of its medieval name", () => {
    const midiNoteNumbers = new Map(
      PITCH_SEEDS.map(({ midiNoteNumber, name }) => [name, midiNoteNumber]),
    );

    expect(
      GUIDONIAN_HAND_POSITION_SEEDS.map(({ noteName, pitch }) => [
        noteName,
        midiNoteNumbers.get(pitch),
      ]),
    ).toStrictEqual([
      ["Gamma ut", 43],
      ["A re", 45],
      ["B mi", 47],
      ["C fa ut", 48],
      ["D sol re", 50],
      ["E la mi", 52],
      ["F fa ut", 53],
      ["G sol re ut", 55],
      ["a la mi re", 57],
      ["b fa b mi", 59],
      ["c sol fa ut", 60],
      ["d la sol re", 62],
      ["e la mi", 64],
      ["f fa ut", 65],
      ["g sol re ut", 67],
      ["aa la mi re", 69],
      ["bb fa bb mi", 71],
      ["cc sol fa", 72],
      ["dd la sol", 74],
      ["ee la", 76],
    ]);
  });

  describe("hexachord syllables", () => {
    it.each(GAMUT_NOTES)(
      "gives %s (MIDI %i) the syllables %j across the gamut",
      (_noteName, midiNoteNumber, expectedSyllables) => {
        const syllables = service
          .deriveHexachordSyllables(midiNoteNumber, HEXACHORD_SEEDS)
          .map(({ solfeggioName }) => solfeggioName);

        expect(syllables.toSorted()).toStrictEqual(
          [...expectedSyllables].toSorted(),
        );
      },
    );

    it("gives each syllable the number of letters above the hexachord's starting letter", () => {
      for (let midiNoteNumber = 43; midiNoteNumber <= 76; midiNoteNumber += 1) {
        for (const {
          hexachordName,
          solfeggioName,
        } of service.deriveHexachordSyllables(
          midiNoteNumber,
          HEXACHORD_SEEDS,
        )) {
          const startingLetter = HEXACHORD_SEEDS.find(
            ({ name }) => name === hexachordName,
          )?.startingLetter;
          const lettersAbove =
            (naturalLetterIndex(letterOf(midiNoteNumber)) -
              naturalLetterIndex(startingLetter ?? "") +
              NATURAL_LETTERS.length) %
            NATURAL_LETTERS.length;

          expect(SYLLABLE_NAMES[lettersAbove]).toBe(solfeggioName);
        }
      }
    });

    it("never gives one pitch two syllables in the same hexachord, and never uses Ti", () => {
      for (let midiNoteNumber = 43; midiNoteNumber <= 76; midiNoteNumber += 1) {
        const syllables = service.deriveHexachordSyllables(
          midiNoteNumber,
          HEXACHORD_SEEDS,
        );
        const hexachordNames = syllables.map(
          ({ hexachordName }) => hexachordName,
        );

        expect(new Set(hexachordNames).size).toBe(hexachordNames.length);
        expect(
          syllables.some(({ solfeggioName }) => solfeggioName === "Ti"),
        ).toBe(false);
      }
    });

    it("starts the Natural hexachord on C, the Hard on G and the Soft on F", () => {
      expect(
        HEXACHORD_SEEDS.map(({ name, startingLetter, traditionalName }) => [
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
});
