import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../attribute-context/attribute-context.service";
import { BettiNumber0CountAttributeService } from "../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { InflectionCountAttributeService } from "../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.service";
import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TotalTurnCountAttributeService } from "../path-utilities/modules/inflection-count-attribute/total-turn-count-attribute.service";
import { TightestTurnCountAttributeService } from "../path-utilities/modules/reverses-at-its-tightest-turn-attribute/tightest-turn-count-attribute.service";
import { TileCrossingCountAttributeService } from "../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-count-attribute.service";
import { ForkCountAttributeService } from "../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DoubleHorizontalEdgeCountAttributeService } from "../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-attribute/double-horizontal-edge-count-attribute.service";
import { LongestHorizontalRunLengthAttributeService } from "../submatrix-utilities/modules/run-utilities/longest-horizontal-run-length-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";

import { ComparisonAttributesModule } from "./comparison-attributes.module";
import { ComparisonAttributesService } from "./comparison-attributes.service";

/** Each comparison, a Code having it, and a Code lacking it. */
const COMPARISONS = [
  ["longestOneWayTurnEqualsTwiceRowsMinusTwo", "02x03y65cca9", "02x03y046da9"],
  ["longestOneWayTurnEqualsRows", "02x03y046da9", "02x03y65cca9"],
  ["longestOneWayTurnEqualsRowsMinusOne", "02x03y044ca9", "02x03y046da9"],
  ["tightestTurnsEqualFreeEnds", "02x03y045ea9", "02x03y044ca9"],
  ["tightestTurnsEqualComponents", "02x03y44cca9", "02x03y044ca9"],
  ["freeEndsEqualTwiceComponents", "02x03y44c8a1", "02x03y044ca9"],
  ["freeEndsEqualForks", "02x03y044cbb", "02x03y044ca9"],
  [
    "totalTurnsEqualTwiceRowsTimesComponents",
    "03x03y563ca5a39",
    "02x03y044ca9",
  ],
  ["inflectionsEqualComponents", "02x03y045aa1", "02x03y044ca9"],
  ["longestHorizontalRunEqualsRowsMinusOne", "02x03y040c3b", "02x03y044ca9"],
  ["longestHorizontalRunEqualsColumnsMinusOne", "02x03y044ca9", "02x03y040c3b"],
  ["longestVerticalRunEqualsRowsMinusOne", "02x03y044ca9", "02x03y045a92"],
  ["longestVerticalRunEqualsRowsMinusTwo", "02x03y045a92", "02x03y044ca9"],
  ["columnsEqualTwiceRowsMinusTwo", "04x03y5656cc889a33", "03x03y563cc09a3"],
  ["independentCyclesEqualRows", "02x03y047fbb", "02x03y047fa9"],
  ["tileCrossingsEqualRows", "02x03y529212", "02x03y045a92"],
  [
    "longestOneWayTurnExceedsTightestTurnsByAtLeastFour",
    "03x03y563cc09a3",
    "02x03y65cca9",
  ],
  [
    "longestOneWayTurnExceedsInflectionsByAtLeastSix",
    "04x03y5656cc889a33",
    "03x03y563cc09a3",
  ],
  [
    "doubleHorizontalEdgesAreAtLeastColumnsMinusOne",
    "02x03y040c3b",
    "02x03y044ca9",
  ],
  [
    "totalTurnCountIsAtMostTwo",
    "02x03y044ca9",
    "16x02y12756375423737163398829ab33b1a3b",
  ],
] as const;

describe(ComparisonAttributesService, () => {
  let contextService: AttributeContextService;
  let service: ComparisonAttributesService;

  /** Whether the comparison under `key` holds for a Code's repeating unit. */
  function compare(key: string, code: string): boolean | undefined {
    return service.evaluators
      .find(({ metadata }) => metadata.key === key)
      ?.compute(contextService.create(code));
  }

  beforeAll(async () => {
    const real = await buildTestingModule(AttributeContextService, {
      imports: [CodeModule, ComparisonAttributesModule, MatrixModule],
    });

    contextService = real.instance;
    service = real.module.get(ComparisonAttributesService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonAttributesService, {
      mocks: [
        BettiNumber0CountAttributeService,
        BettiNumber1CountAttributeService,
        DoubleHorizontalEdgeCountAttributeService,
        ForkCountAttributeService,
        FreeEndCountAttributeService,
        InflectionCountAttributeService,
        LongestHorizontalRunLengthAttributeService,
        LongestVerticalRunLengthAttributeService,
        MaximumMonotonicTurnLengthAttributeService,
        TightestTurnCountAttributeService,
        TileCrossingCountAttributeService,
        TotalTurnCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(ComparisonAttributesService);
  });

  it("describes each comparison as a yes-or-no comparison", () => {
    expect(
      service.evaluators.map(({ metadata }) => [
        metadata.key,
        metadata.category,
        metadata.valueType,
      ]),
    ).toStrictEqual(COMPARISONS.map(([key]) => [key, "comparison", "boolean"]));
  });

  it.each(COMPARISONS)(
    "%s holds for %s and not for %s",
    (key, trueCode, falseCode) => {
      expect(compare(key, trueCode)).toBe(true);
      expect(compare(key, falseCode)).toBe(false);
    },
  );
});
