import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PitchService } from "./pitch.service";

import type { PitchSeed } from "../../music.types";

describe(PitchService, () => {
  let service: PitchService;
  let pitchSeeds: readonly PitchSeed[];

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PitchService));
    pitchSeeds = service.buildSeeds();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PitchService);

    expect(instance).toBeInstanceOf(PitchService);
  });

  describe("pitches", () => {
    it("builds one pitch per MIDI note, ranked in order from C-1 to G9", () => {
      expect(pitchSeeds).toHaveLength(128);
      expect(pitchSeeds[0]).toMatchObject({
        midiNoteNumber: 0,
        name: "C-1",
        octave: -1,
        rank: 1,
        slug: "c-minus-1",
      });
      expect(pitchSeeds.at(-1)).toMatchObject({
        midiNoteNumber: 127,
        name: "G9",
        rank: 128,
      });
      expect(pitchSeeds.map(({ rank }) => rank)).toStrictEqual(
        Array.from({ length: 128 }, (_unused, index) => index + 1),
      );
    });

    it("computes the 12-tone equal temperament frequency from A4 = 440 hertz", () => {
      expect(service.computeFrequencyHertz(69)).toBe(440);
      expect(service.computeFrequencyHertz(60)).toBe(261.6256);
      expect(service.computeFrequencyHertz(21)).toBe(27.5);
      expect(service.computeFrequencyHertz(108)).toBe(4186.009);
      expect(service.computeFrequencyHertz(0)).toBe(8.1758);
      expect(service.computeFrequencyHertz(21)).toBe(27.5);
      expect(service.computeFrequencyHertz(127)).toBe(12_543.854);
    });

    it("names the black keys with both spellings, a sharp symbol and a stated slug", () => {
      expect(service.buildSeed(61)).toMatchObject({
        flatName: "D♭4",
        name: "C♯4/D♭4",
        sharpName: "C♯4",
        slug: "c-sharp-4",
        symbol: "♯",
      });
      expect(service.buildSeed(60)).toMatchObject({
        flatName: "C4",
        name: "C4",
        sharpName: "C4",
      });
      expect(service.buildSeed(60).symbol).toBeUndefined();
      expect(service.buildSeed(60).slug).toBeUndefined();
    });

    it("gives every pitch a distinct emoji from its octave keycap and clock face", () => {
      expect(new Set(pitchSeeds.map(({ emoji }) => emoji)).size).toBe(128);
      expect(service.buildSeed(60).emoji).toBe("4️⃣🕛");
      expect(service.buildSeed(0).emoji).toBe("➖1️⃣🕛");
      expect(service.buildSeed(127).emoji).toBe("9️⃣🕖");
    });

    it("says in the note of every pitch below 20 hertz that it is infrasonic, and of no other", () => {
      for (const { frequencyHertz, note } of pitchSeeds) {
        expect((note ?? "").includes("infrasonic")).toBe(frequencyHertz < 20);
      }

      expect(
        pitchSeeds.filter(({ frequencyHertz }) => frequencyHertz < 20),
      ).toHaveLength(16);
    });

    it("gives every pitch a note of at least four words ending in a full stop", () => {
      for (const { note } of pitchSeeds) {
        expect((note ?? "").split(/\s+/u).length).toBeGreaterThanOrEqual(4);
        expect(note).toMatch(/\.$/u);
      }

      expect(service.buildSeed(69).note).toBe(
        "Concert pitch, the orchestral tuning reference, tuned to 440 hertz.",
      );
    });
  });
});
