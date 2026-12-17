import { describe, expect, it } from "vitest";

import { HEXACHORD_SEEDS } from "./modules/hexachord/hexachord.constants";
import { PitchService } from "./modules/pitch/pitch.service";
import { deriveHexachordSyllables } from "./music.utilities";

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

describe("music utilities", () => {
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
