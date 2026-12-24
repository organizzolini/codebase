import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../characteristic-context/characteristic-context.service";
import { BettiNumber0CountCharacteristicService } from "../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.service";
import { BettiNumber1CountCharacteristicService } from "../path-utilities/modules/betti-number-0-count-characteristic/betti-number-1-count-characteristic.service";
import { FreeEndCountCharacteristicService } from "../path-utilities/modules/betti-number-0-count-characteristic/free-end-count-characteristic.service";
import { InflectionCountCharacteristicService } from "../path-utilities/modules/inflection-count-characteristic/inflection-count-characteristic.service";
import { MaxMonotonicTurnLengthCharacteristicService as MaximumMonotonicTurnLengthCharacteristicService } from "../path-utilities/modules/inflection-count-characteristic/max-monotonic-turn-length-characteristic.service";
import { TotalTurnCountCharacteristicService } from "../path-utilities/modules/inflection-count-characteristic/total-turn-count-characteristic.service";
import { TightestTurnCountCharacteristicService } from "../path-utilities/modules/reverses-at-its-tightest-turn-characteristic/tightest-turn-count-characteristic.service";
import { TileCrossingCountCharacteristicService } from "../path-utilities/modules/tile-crossing-component-delta-count-characteristic/tile-crossing-count-characteristic.service";
import { ForkCountCharacteristicService } from "../submatrix-utilities/modules/fork-count-characteristic/fork-count-characteristic.service";
import { DoubleHorizontalEdgeCountCharacteristicService } from "../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-characteristic/double-horizontal-edge-count-characteristic.service";
import { LongestHorizontalRunLengthCharacteristicService } from "../submatrix-utilities/modules/run-utilities/longest-horizontal-run-length-characteristic.service";
import { LongestVerticalRunLengthCharacteristicService } from "../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-characteristic.service";

import { ComparisonCharacteristicsModule } from "./comparison-characteristics.module";
import { ComparisonCharacteristicsService } from "./comparison-characteristics.service";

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

describe(ComparisonCharacteristicsService, () => {
  let contextService: CharacteristicContextService;
  let service: ComparisonCharacteristicsService;

  /** Whether the comparison under `key` holds for a Code's repeating unit. */
  function compare(key: string, code: string): boolean | undefined {
    return service.evaluators
      .find(({ metadata }) => metadata.key === key)
      ?.compute(contextService.create(code));
  }

  beforeAll(async () => {
    const real = await buildTestingModule(CharacteristicContextService, {
      imports: [CodeModule, ComparisonCharacteristicsModule, MatrixModule],
    });

    contextService = real.instance;
    service = real.module.get(ComparisonCharacteristicsService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ComparisonCharacteristicsService,
      {
        mocks: [
          BettiNumber0CountCharacteristicService,
          BettiNumber1CountCharacteristicService,
          DoubleHorizontalEdgeCountCharacteristicService,
          ForkCountCharacteristicService,
          FreeEndCountCharacteristicService,
          InflectionCountCharacteristicService,
          LongestHorizontalRunLengthCharacteristicService,
          LongestVerticalRunLengthCharacteristicService,
          MaximumMonotonicTurnLengthCharacteristicService,
          TightestTurnCountCharacteristicService,
          TileCrossingCountCharacteristicService,
          TotalTurnCountCharacteristicService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(ComparisonCharacteristicsService);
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
