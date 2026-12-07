import { describe, expect, it } from "vitest";

import { HEXACHORD_SEEDS } from "./modules/hexachord/hexachord.constants";
import { PITCH_SEEDS } from "./modules/pitch/pitch.constants";
import {
  buildPitchSeed,
  computeFrequencyHertz,
  deriveHexachordSyllables,
} from "./music.utilities";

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
  return buildPitchSeed(midiNoteNumber).flatName.slice(0, 1);
}

/** The position of a letter among the natural letters starting from C. */
function naturalLetterIndex(letter: string): number {
  return NATURAL_LETTERS.indexOf(letter);
}

describe("music utilities", () => {
  describe("pitches", () => {
    it("builds one pitch per MIDI note, ranked in order from C-1 to G9", () => {
      expect(PITCH_SEEDS).toHaveLength(128);
      expect(PITCH_SEEDS[0]).toMatchObject({
        midiNoteNumber: 0,
        name: "C-1",
        octave: -1,
        rank: 1,
        slug: "c-minus-1",
      });
      expect(PITCH_SEEDS.at(-1)).toMatchObject({
        midiNoteNumber: 127,
        name: "G9",
        rank: 128,
      });
      expect(PITCH_SEEDS.map(({ rank }) => rank)).toStrictEqual(
        Array.from({ length: 128 }, (_unused, index) => index + 1),
      );
    });

    it("computes the 12-tone equal temperament frequency from A4 = 440 hertz", () => {
      expect(computeFrequencyHertz(69)).toBe(440);
      expect(computeFrequencyHertz(60)).toBe(261.6256);
      expect(computeFrequencyHertz(21)).toBe(27.5);
      expect(computeFrequencyHertz(108)).toBe(4186.009);
      expect(computeFrequencyHertz(0)).toBe(8.1758);
      expect(computeFrequencyHertz(21)).toBe(27.5);
      expect(computeFrequencyHertz(127)).toBe(12_543.854);
    });

    it("names the black keys with both spellings, a sharp symbol and a stated slug", () => {
      expect(buildPitchSeed(61)).toMatchObject({
        flatName: "D♭4",
        name: "C♯4/D♭4",
        sharpName: "C♯4",
        slug: "c-sharp-4",
        symbol: "♯",
      });
      expect(buildPitchSeed(60)).toMatchObject({
        flatName: "C4",
        name: "C4",
        sharpName: "C4",
      });
      expect(buildPitchSeed(60).symbol).toBeUndefined();
      expect(buildPitchSeed(60).slug).toBeUndefined();
    });

    it("gives every pitch a distinct emoji from its octave keycap and clock face", () => {
      expect(new Set(PITCH_SEEDS.map(({ emoji }) => emoji)).size).toBe(128);
      expect(buildPitchSeed(60).emoji).toBe("4️⃣🕛");
      expect(buildPitchSeed(0).emoji).toBe("➖1️⃣🕛");
      expect(buildPitchSeed(127).emoji).toBe("9️⃣🕖");
    });

    it("says in the note of every pitch below 20 hertz that it is infrasonic, and of no other", () => {
      for (const { frequencyHertz, note } of PITCH_SEEDS) {
        expect((note ?? "").includes("infrasonic")).toBe(frequencyHertz < 20);
      }

      expect(
        PITCH_SEEDS.filter(({ frequencyHertz }) => frequencyHertz < 20),
      ).toHaveLength(16);
    });

    it("gives every pitch a note of at least four words ending in a full stop", () => {
      for (const { note } of PITCH_SEEDS) {
        expect((note ?? "").split(/\s+/u).length).toBeGreaterThanOrEqual(4);
        expect(note).toMatch(/\.$/u);
      }

      expect(buildPitchSeed(69).note).toBe(
        "Concert pitch, the orchestral tuning reference, tuned to 440 hertz.",
      );
    });
  });

  describe("hexachord syllables", () => {
    it.each(GAMUT_NOTES)(
      "gives %s (MIDI %i) the syllables %j across the gamut",
      (_noteName, midiNoteNumber, expectedSyllables) => {
        const syllables = deriveHexachordSyllables(
          midiNoteNumber,
          HEXACHORD_SEEDS,
        ).map(({ solfeggioName }) => solfeggioName);

        expect(syllables.toSorted()).toStrictEqual(
          [...expectedSyllables].toSorted(),
        );
      },
    );

    it("gives each syllable the number of letters above the hexachord's starting letter", () => {
      for (let midiNoteNumber = 43; midiNoteNumber <= 76; midiNoteNumber += 1) {
        for (const { hexachordName, solfeggioName } of deriveHexachordSyllables(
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
        const syllables = deriveHexachordSyllables(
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
