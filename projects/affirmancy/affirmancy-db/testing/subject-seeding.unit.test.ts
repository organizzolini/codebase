import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AstrologyService } from "../src/modules/subject/modules/subject/modules/astrology/astrology.service";
import { BodyService } from "../src/modules/subject/modules/subject/modules/body/body.service";
import { ChakraService } from "../src/modules/subject/modules/subject/modules/body/modules/chakra/chakra.service";
import { HAND_FINGER_SEEDS } from "../src/modules/subject/modules/subject/modules/body/modules/hand/hand.constants";
import { HandService } from "../src/modules/subject/modules/subject/modules/body/modules/hand/hand.service";
import { CardService } from "../src/modules/subject/modules/subject/modules/card/card.service";
import { ChristianityService } from "../src/modules/subject/modules/subject/modules/christianity/christianity.service";
import { ElementService } from "../src/modules/subject/modules/subject/modules/element/element.service";
import { KabbalahService } from "../src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service";
import { RuneService } from "../src/modules/subject/modules/subject/modules/rune/rune.service";
import { SubjectService } from "../src/modules/subject/subject.service";

import { restoreRowLookups, statingColumns } from "./subject-seeding";

import type { SeedingService } from "../src/modules/database/database.types";
import type { Type } from "@nestjs/common";
import type { EntityManager } from "typeorm";

/** Each service, the row its first link names, and earlier lookups. */
const MISSING_ROWS: readonly (readonly [
  Type<SeedingService>,
  string,
  readonly string[],
])[] = [
  [AstrologyService, "Gold", []],
  [BodyService, "Aries", []],
  [CardService, "Fire", []],
  [ChakraService, "Red", []],
  [ChristianityService, "Humility", []],
  [ElementService, "Red", []],
  [HandService, "Venus", HAND_FINGER_SEEDS.map(({ name }) => name)],
  [KabbalahService, "Crown Chakra (Sahasrara)", []],
  [RuneService, "First: Creation (Frey and Freja)", []],
];

/** Loads each seeding service's module afresh. */
const LOADS: readonly (readonly [string, () => Promise<object>])[] = [
  [
    "AstrologyService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/astrology/astrology.service"),
  ],
  [
    "BodyService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/body/body.service"),
  ],
  [
    "CardService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/card/card.service"),
  ],
  [
    "ChakraService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/body/modules/chakra/chakra.service"),
  ],
  [
    "ChristianityService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/christianity/christianity.service"),
  ],
  [
    "HandService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/body/modules/hand/hand.service"),
  ],
  [
    "KabbalahService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/kabbalah/kabbalah.service"),
  ],
  [
    "KabbalahWorldService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.service"),
  ],
  [
    "RuneService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/rune/rune.service"),
  ],
  [
    "SolfeggioService",
    async () =>
      import("../src/modules/subject/modules/subject/modules/music/modules/solfeggio/solfeggio.service"),
  ],
];

describe("subject seeding services", () => {
  it.each(MISSING_ROWS)(
    "%o names the seeded row %s when it is missing",
    async (service, missingName, lookupNames) => {
      const { instance, mock } = await buildTestingModule(service, {
        mocks: [SubjectService],
      });

      mock(SubjectService).loadSubjects.mockResolvedValue(new Map());
      mock(SubjectService).seedLookups.mockResolvedValue(
        new Map(lookupNames.map((name) => [name, createMock()])),
      );
      mock(SubjectService).seedSubjects.mockImplementation(statingColumns());
      restoreRowLookups(mock(SubjectService));

      await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
        `There is no seeded row named ${missingName}.`,
      );
    },
  );

  it.each(LOADS)(
    "%s loads while the subject service module is still undefined, as when two modules import each other",
    async (name, load) => {
      vi.resetModules();
      vi.doMock("../src/modules/subject/subject.service", () => ({
        SubjectService: undefined,
      }));

      await expect(load()).resolves.toHaveProperty(name);

      vi.doUnmock("../src/modules/subject/subject.service");
      vi.resetModules();
    },
  );
});
