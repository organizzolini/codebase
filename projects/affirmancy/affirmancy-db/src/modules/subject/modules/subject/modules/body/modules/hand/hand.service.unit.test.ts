import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { restoreRowLookups } from "../../../../../../../../../testing/row-lookups";
import { statingColumns } from "../../../../../../../../../testing/stating-columns";
import { SubjectService } from "../../../../../../subject.service";

import { HAND_FINGER_SEEDS } from "./hand.constants";
import { HandService } from "./hand.service";
import { HAND_PHALANX_SEEDS } from "./modules/hand-phalanx/hand-phalanx.constants";
import { HAND_REGION_SEEDS } from "./modules/hand-region/hand-region.constants";
import { PALM_LINE_SEEDS } from "./modules/palm-line/palm-line.constants";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(HandService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(HandService, moduleOptions);

    expect(instance).toBeInstanceOf(HandService);
  });

  it("names the seeded planet a mount links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      HandService,
      moduleOptions,
    );

    mock(SubjectService).seedLookups.mockResolvedValue(
      new Map(HAND_FINGER_SEEDS.map((seed) => [seed.name, createMock()])),
    );
    mock(SubjectService).loadSubjects.mockResolvedValue(new Map());
    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());
    restoreRowLookups(mock(SubjectService));

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named Venus.",
    );
  });

  it("loads while the subject service module is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("../../../../../../subject.service", () => ({
      SubjectService: undefined,
    }));

    const { HandService: LoadedHandService } = await import("./hand.service");

    expect(LoadedHandService).toBeDefined();

    vi.doUnmock("../../../../../../subject.service");
    vi.resetModules();
  });

  it("seeds the five fingers, eight regions, 15 phalanges and 17 palm lines", () => {
    expect(HAND_FINGER_SEEDS).toHaveLength(5);
    expect(HAND_REGION_SEEDS).toHaveLength(8);
    expect(HAND_PHALANX_SEEDS).toHaveLength(15);
    expect(PALM_LINE_SEEDS).toHaveLength(17);
  });

  it("links every phalanx and region to a seeded finger", () => {
    const fingerNames = new Set(HAND_FINGER_SEEDS.map((seed) => seed.name));

    for (const seed of HAND_PHALANX_SEEDS) {
      expect(fingerNames.has(seed.finger)).toBe(true);
    }

    for (const seed of HAND_REGION_SEEDS) {
      expect(seed.finger === null || fingerNames.has(seed.finger)).toBe(true);
    }
  });

  it("gives every finger, the thumb included, positions 1 to 3", () => {
    for (const finger of ["Thumb", "Pointer", "Middle", "Ring", "Pinky"]) {
      expect(
        HAND_PHALANX_SEEDS.filter((seed) => seed.finger === finger).map(
          (seed) => seed.position,
        ),
      ).toStrictEqual([1, 2, 3]);
    }
  });

  it("gives each finger its traditional planet on every phalanx", () => {
    const planetsByFinger = new Map([
      ["Middle", "Saturn"],
      ["Pinky", "Mercury"],
      ["Pointer", "Jupiter"],
      ["Ring", "Sun"],
      ["Thumb", "Venus"],
    ]);

    for (const seed of HAND_PHALANX_SEEDS) {
      expect(seed.planet).toBe(planetsByFinger.get(seed.finger));
    }
  });

  it("gives the four fingers a sign by position, tips cardinal, middles fixed and bases mutable, and the thumb none", () => {
    const signsByPosition = new Map([
      [1, ["Aries", "Cancer", "Libra", "Capricorn"]],
      [2, ["Taurus", "Leo", "Scorpio", "Aquarius"]],
      [3, ["Gemini", "Virgo", "Sagittarius", "Pisces"]],
    ]);

    for (const [position, signs] of signsByPosition) {
      expect(
        HAND_PHALANX_SEEDS.filter(
          (seed) => seed.position === position && seed.finger !== "Thumb",
        ).map((seed) => seed.sign),
      ).toStrictEqual(signs);
    }

    expect(
      HAND_PHALANX_SEEDS.filter((seed) => seed.finger === "Thumb").map(
        (seed) => seed.sign,
      ),
    ).toStrictEqual([null, null, null]);
  });

  it("says in every note that the sign is modern, where there is one", () => {
    for (const seed of HAND_PHALANX_SEEDS.filter(({ sign }) => sign !== null)) {
      expect(seed.note).toContain("modern");
      expect(seed.note).toContain("traditional palmistry ruler");
    }
  });
});
