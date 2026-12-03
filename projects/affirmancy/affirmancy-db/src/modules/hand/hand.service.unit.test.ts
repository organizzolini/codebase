import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { statingColumns } from "../../../testing/stating-columns";
import { SubjectService } from "../subject/subject.service";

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

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named Venus.",
    );
  });

  it("loads while the subject service module is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("../subject/subject.service", () => ({
      SubjectService: undefined,
    }));

    const { HandService: LoadedHandService } = await import("./hand.service");

    expect(LoadedHandService).toBeDefined();

    vi.doUnmock("../subject/subject.service");
    vi.resetModules();
  });

  it("seeds the five fingers, eight regions, 12 phalanges and two palm lines", () => {
    expect(HAND_FINGER_SEEDS).toHaveLength(5);
    expect(HAND_REGION_SEEDS).toHaveLength(8);
    expect(HAND_PHALANX_SEEDS).toHaveLength(12);
    expect(PALM_LINE_SEEDS).toHaveLength(2);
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

  it("gives the thumb no phalanx and each other finger positions 1 to 3", () => {
    expect(
      HAND_PHALANX_SEEDS.filter((seed) => seed.finger === "Thumb"),
    ).toHaveLength(0);

    for (const finger of ["Pointer", "Middle", "Ring", "Pinky"]) {
      expect(
        HAND_PHALANX_SEEDS.filter((seed) => seed.finger === finger).map(
          (seed) => seed.position,
        ),
      ).toStrictEqual([1, 2, 3]);
    }
  });
});
