// Fragments of hexadecimal meander Codes used as test fixtures, not words.
// cspell:ignore ccccccbb ccccccccbbb ccccccccccccbb

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { BettiNumber1CountAttributeService } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { CrossCountAttributeService } from "../../../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DotCountAttributeService } from "../../../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../../../../../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";
import { PatternAttributesModule } from "../../../strand-utilities/pattern-attributes.module";

import { IsArcadeAttributeService } from "./is-arcade-attribute.service";

import type { AttributeContext } from "../../../../../../attributes.types";

describe(IsArcadeAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsArcadeAttributeService, {
      mocks: [
        BettiNumber1CountAttributeService,
        CrossCountAttributeService,
        DotCountAttributeService,
        ForkCountAttributeService,
        FreeEndCountAttributeService,
        LongestVerticalRunLengthAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsArcadeAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsArcadeAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsArcadeAttributeService);
    });

    it.each([
      {
        code: "06x03y446775ccccccbb988a",
        expected: true,
        shape: "a three-column arcade",
      },
      {
        code: "06x04y446775ccccccccccccbb988a",
        expected: true,
        shape: "a four-column arcade",
      },
      {
        code: "08x03y44467775ccccccccbbb9888a",
        expected: true,
        shape: "a tall arcade",
      },
      { code: "02x03y56cca9", expected: false, shape: "a small loop" },
      { code: "02x01y21", expected: false, shape: "a single vertical" },
      { code: "02x05y3333333321", expected: false, shape: "a hooked line" },
    ])("reports $expected for $shape ($code)", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const context: AttributeContext = {
      code: { columns: 3, digits: "000000", repeats: 1, rows: 3 },
      columns: 3,
      matrix: [],
      rows: 3,
    };
    const base = {
      bettiNumber1Count: 1,
      crossCount: 0,
      dotCount: 0,
      forkCount: 2,
      freeEndCount: 2,
      longestVerticalRunLength: 2,
    };
    const values = { ...base };
    let service: IsArcadeAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsArcadeAttributeService, {
        providers: [
          {
            provide: BettiNumber1CountAttributeService,
            useValue: { compute: (): number => values.bettiNumber1Count },
          },
          {
            provide: CrossCountAttributeService,
            useValue: { compute: (): number => values.crossCount },
          },
          {
            provide: DotCountAttributeService,
            useValue: { compute: (): number => values.dotCount },
          },
          {
            provide: ForkCountAttributeService,
            useValue: { compute: (): number => values.forkCount },
          },
          {
            provide: FreeEndCountAttributeService,
            useValue: { compute: (): number => values.freeEndCount },
          },
          {
            provide: LongestVerticalRunLengthAttributeService,
            useValue: {
              compute: (): number => values.longestVerticalRunLength,
            },
          },
        ],
      });

      service = built.instance;
    });

    beforeEach(() => {
      Object.assign(values, base);
    });

    it.each([
      {
        change: {},
        expected: true,
        reason: "looped rails with one tooth per fork",
      },
      {
        change: { forkCount: 3, freeEndCount: 3 },
        expected: true,
        reason: "three forks and three free ends",
      },
      {
        change: { bettiNumber1Count: 3 },
        expected: true,
        reason: "several loops",
      },
      { change: { crossCount: 1 }, expected: false, reason: "a cross" },
      { change: { dotCount: 1 }, expected: false, reason: "a bare dot" },
      {
        change: { forkCount: 1, freeEndCount: 1 },
        expected: false,
        reason: "a single fork",
      },
      {
        change: { freeEndCount: 3 },
        expected: false,
        reason: "more free ends than forks",
      },
      {
        change: { freeEndCount: 1 },
        expected: false,
        reason: "fewer free ends than forks",
      },
      { change: { bettiNumber1Count: 0 }, expected: false, reason: "no loop" },
      {
        change: { longestVerticalRunLength: 1 },
        expected: false,
        reason: "a run one short",
      },
      {
        change: { longestVerticalRunLength: 3 },
        expected: false,
        reason: "a run past the band",
      },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
