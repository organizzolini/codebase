import { describe, expect, it } from "vitest";

import { PITCH_SEEDS } from "./pitch.constants";
import { buildPitchSeed, computeFrequencyHertz } from "./pitch.utilities";

describe("pitch utilities", () => {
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
});
