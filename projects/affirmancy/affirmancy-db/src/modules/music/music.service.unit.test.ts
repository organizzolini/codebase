import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { statingColumns } from "../../../testing/stating-columns";
import { SubjectService } from "../subject/subject.service";

import { GUIDONIAN_HAND_POSITION_SEEDS } from "./modules/guidonian-hand-position/guidonian-hand-position.constants";
import { HEXACHORD_SEEDS } from "./modules/hexachord/hexachord.constants";
import { PITCH_SEEDS } from "./modules/pitch/pitch.constants";
import { MusicService } from "./music.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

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

  it("seeds 88 pitches, 3 hexachords and only the verified positions", () => {
    expect(PITCH_SEEDS).toHaveLength(88);
    expect(HEXACHORD_SEEDS).toHaveLength(3);
    expect(
      GUIDONIAN_HAND_POSITION_SEEDS.map(({ position }) => position),
    ).toStrictEqual([1, 2, 3, 4]);
  });

  it("links every position to a seeded pitch and a thumb or pointer phalanx", () => {
    const pitchNames = new Set(PITCH_SEEDS.map(({ name }) => name));

    for (const seed of GUIDONIAN_HAND_POSITION_SEEDS) {
      expect(pitchNames.has(seed.pitch)).toBe(true);
      expect(
        seed.alternatePitch === null || pitchNames.has(seed.alternatePitch),
      ).toBe(true);
      expect(seed.handPhalanx).toMatch(/Thumb|Pointer/u);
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
    ]);
  });
});
