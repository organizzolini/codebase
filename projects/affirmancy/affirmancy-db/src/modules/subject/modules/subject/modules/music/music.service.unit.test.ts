import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { statingColumns } from "../../../../../../../testing/stating-columns";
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

describe(MusicService, () => {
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
});
