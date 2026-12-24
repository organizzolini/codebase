import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { EndsOnBorderRulesAttributeService } from "../../../path-utilities/modules/end-utilities/ends-on-border-rules-attribute.service";
import { ReversesAtItsTightestTurnAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service";
import { TileCrossingCountAttributeService } from "../../../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-count-attribute.service";
import { DensityAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/density-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";

import { StrandUtilitiesService } from "./strand-utilities.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(StrandUtilitiesService, () => {
  const context: AttributeContext = {
    code: { columns: 5, digits: "0".repeat(20), repeats: 1, rows: 4 },
    columns: 5,
    matrix: [],
    rows: 4,
  };
  const base = {
    bettiNumber0Count: 1,
    density: 1,
    dotCount: 0,
    endsOnBorderRules: false,
    freeEndCount: 2,
    reversesAtItsTightestTurn: true,
    tileCrossingCount: 0,
  };
  const values = { ...base };
  let service: StrandUtilitiesService;

  beforeAll(async () => {
    const built = await buildTestingModule(StrandUtilitiesService, {
      providers: [
        {
          provide: BettiNumber0CountAttributeService,
          useValue: { compute: (): number => values.bettiNumber0Count },
        },
        {
          provide: DensityAttributeService,
          useValue: { compute: (): number => values.density },
        },
        {
          provide: DotCountAttributeService,
          useValue: { compute: (): number => values.dotCount },
        },
        {
          provide: EndsOnBorderRulesAttributeService,
          useValue: { compute: (): boolean => values.endsOnBorderRules },
        },
        {
          provide: FreeEndCountAttributeService,
          useValue: { compute: (): number => values.freeEndCount },
        },
        {
          provide: ReversesAtItsTightestTurnAttributeService,
          useValue: {
            compute: (): boolean => values.reversesAtItsTightestTurn,
          },
        },
        {
          provide: TileCrossingCountAttributeService,
          useValue: { compute: (): number => values.tileCrossingCount },
        },
      ],
    });

    service = built.instance;
  });

  beforeEach(() => {
    Object.assign(values, base);
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(StrandUtilitiesService, {
      mocks: [
        BettiNumber0CountAttributeService,
        DensityAttributeService,
        DotCountAttributeService,
        EndsOnBorderRulesAttributeService,
        FreeEndCountAttributeService,
        ReversesAtItsTightestTurnAttributeService,
        TileCrossingCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(StrandUtilitiesService);
  });

  describe("hasStrandEnds", () => {
    it.each([
      { bettiNumber0Count: 1, expected: true, freeEndCount: 2, strands: 1 },
      { bettiNumber0Count: 2, expected: true, freeEndCount: 4, strands: 2 },
      { bettiNumber0Count: 4, expected: true, freeEndCount: 8, strands: 4 },
      { bettiNumber0Count: 2, expected: false, freeEndCount: 4, strands: 1 },
      { bettiNumber0Count: 1, expected: false, freeEndCount: 3, strands: 1 },
      { bettiNumber0Count: 2, expected: false, freeEndCount: 2, strands: 2 },
    ])(
      "reports $expected for $bettiNumber0Count components and $freeEndCount free ends as $strands strands",
      ({ bettiNumber0Count, expected, freeEndCount, strands }) => {
        Object.assign(values, { bettiNumber0Count, freeEndCount });

        expect(service.hasStrandEnds(context, strands)).toBe(expected);
      },
    );
  });

  describe("isFullInkWithoutDots", () => {
    it.each([
      { change: {}, expected: true, reason: "full ink and no dots" },
      { change: { density: 0.9 }, expected: false, reason: "a blank point" },
      { change: { dotCount: 1 }, expected: false, reason: "a bare dot" },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.isFullInkWithoutDots(context)).toBe(expected);
    });
  });

  describe("isWrappingReversal", () => {
    const wrapping = { tileCrossingCount: 1 };

    it.each([
      {
        change: {},
        expected: true,
        reason:
          "a reversing strand crossing the tile edge off the border rules",
      },
      {
        change: { tileCrossingCount: 3 },
        expected: true,
        reason: "several tile crossings",
      },
      {
        change: { tileCrossingCount: 0 },
        expected: false,
        reason: "no tile crossing",
      },
      {
        change: { reversesAtItsTightestTurn: false },
        expected: false,
        reason: "no reversal at the tightest turn",
      },
      {
        change: { endsOnBorderRules: true },
        expected: false,
        reason: "ends on the border rules",
      },
      { change: { density: 0.5 }, expected: false, reason: "a blank point" },
      { change: { dotCount: 2 }, expected: false, reason: "bare dots" },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, wrapping, change);

      expect(service.isWrappingReversal(context)).toBe(expected);
    });
  });
});
