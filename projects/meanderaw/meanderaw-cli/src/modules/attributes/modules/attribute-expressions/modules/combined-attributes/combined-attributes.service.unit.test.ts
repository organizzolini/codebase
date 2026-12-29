import { DiscoveryModule } from "@nestjs/core";
import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesModule } from "../../../../attributes.module";
import { AttributesService } from "../../../../attributes.service";
import { ConnectivityModule } from "../../../path-utilities/modules/connectivity/connectivity.module";

import { CombinedAttributesService } from "./combined-attributes.service";

import type { Attributes } from "../../../../attributes.types";

/**
 * Codes, each with the combined attributes it holds, as measured before those
 * became expression trees. Every pattern is held by one and missed by another.
 */
const SAMPLE: readonly (readonly [code: string, held: string])[] = [
  [
    "02x03y56a933",
    "cornerCount=4 density=1 doubleHorizontalEdgesAreAtLeastColumnsMinusOne edgeCount=6 freeEndsEqualForks inflectionsEqualComponents isClasps isParallel longestHorizontalRunEqualsRowsMinusOne longestOneWayTurnEqualsRowsMinusOne longestVerticalRunEqualsRowsMinusTwo tightestTurnsEqualComponents",
  ],
  [
    "06x04y33563361cc25c29a1ca33339",
    "columnsEqualTwiceRowsMinusTwo cornerCount=8 density=1 doubleHorizontalEdgesAreAtLeastColumnsMinusOne edgeCount=22 freeEndsEqualTwiceComponents isChain isDoubleChain longestHorizontalRunEqualsColumnsMinusOne longestOneWayTurnEqualsRows longestOneWayTurnExceedsTightestTurnsByAtLeastFour longestVerticalRunEqualsRowsMinusTwo",
  ],
  [
    "02x01y00",
    "doubleHorizontalEdgesAreAtLeastColumnsMinusOne freeEndsEqualForks isDots longestHorizontalRunEqualsColumnsMinusOne longestHorizontalRunEqualsRowsMinusOne longestOneWayTurnEqualsRowsMinusOne longestOneWayTurnEqualsTwiceRowsMinusTwo longestVerticalRunEqualsRowsMinusOne tightestTurnsEqualFreeEnds totalTurnCountIsAtMostTwo",
  ],
  [
    "01x02y33",
    "density=1 doubleHorizontalEdgesAreAtLeastColumnsMinusOne edgeCount=2 freeEndsEqualForks independentCyclesEqualRows isLines longestHorizontalRunEqualsRowsMinusOne longestVerticalRunEqualsRowsMinusTwo tightestTurnsEqualFreeEnds tileCrossingsEqualRows totalTurnCountIsAtMostTwo",
  ],
  [
    "01x02y48",
    "density=1 doubleHorizontalEdgesAreAtLeastColumnsMinusOne edgeCount=1 freeEndsEqualTwiceComponents isBars isSingleArc longestHorizontalRunEqualsColumnsMinusOne longestVerticalRunEqualsRowsMinusOne totalTurnCountIsAtMostTwo",
  ],
  [
    "01x03y7fb",
    "density=1 doubleHorizontalEdgesAreAtLeastColumnsMinusOne edgeCount=5 forkCount=2 independentCyclesEqualRows isMesh longestVerticalRunEqualsRowsMinusOne tightestTurnsEqualFreeEnds tileCrossingsEqualRows totalTurnCountIsAtMostTwo",
  ],
  [
    "02x02y251a",
    "columnsEqualTwiceRowsMinusTwo cornerCount=2 density=1 edgeCount=3 freeEndsEqualTwiceComponents inflectionsEqualComponents isSingleArc isWaterfalls longestHorizontalRunEqualsColumnsMinusOne longestHorizontalRunEqualsRowsMinusOne longestOneWayTurnEqualsRowsMinusOne longestVerticalRunEqualsRowsMinusOne totalTurnCountIsAtMostTwo",
  ],
  [
    "03x02y23512b",
    "cornerCount=1 density=1 edgeCount=5 forkCount=1 isFork longestHorizontalRunEqualsColumnsMinusOne longestOneWayTurnEqualsRowsMinusOne longestVerticalRunEqualsRowsMinusOne totalTurnCountIsAtMostTwo",
  ],
  [
    "03x02y2543bb",
    "cornerCount=1 density=1 edgeCount=6 forkCount=2 freeEndsEqualForks freeEndsEqualTwiceComponents isArcade longestOneWayTurnEqualsRowsMinusOne longestVerticalRunEqualsRowsMinusOne totalTurnCountIsAtMostTwo",
  ],
  [
    "03x02y2712b1",
    "density=1 edgeCount=5 forkCount=2 isComb longestHorizontalRunEqualsColumnsMinusOne longestVerticalRunEqualsRowsMinusOne totalTurnCountIsAtMostTwo",
  ],
  [
    "03x02y635a39",
    "cornerCount=4 density=1 doubleHorizontalEdgesAreAtLeastColumnsMinusOne edgeCount=6 freeEndsEqualForks isClosedLoop isSnake longestHorizontalRunEqualsColumnsMinusOne longestVerticalRunEqualsRowsMinusOne totalTurnsEqualTwiceRowsTimesComponents",
  ],
  [
    "02x03y56ff9a",
    "cornerCount=4 density=1 edgeCount=8 freeEndsEqualForks independentCyclesEqualRows isCross longestHorizontalRunEqualsRowsMinusOne longestOneWayTurnEqualsRowsMinusOne longestVerticalRunEqualsRowsMinusOne tileCrossingsEqualRows",
  ],
  [
    "03x03y2544adb1a",
    "cornerCount=3 density=1 edgeCount=8 forkCount=2 inflectionsEqualComponents isPureTree longestHorizontalRunEqualsColumnsMinusOne longestHorizontalRunEqualsRowsMinusOne longestVerticalRunEqualsRowsMinusOne",
  ],
  [
    "04x03y6354c69c8a39",
    "columnsEqualTwiceRowsMinusTwo cornerCount=6 density=1 edgeCount=11 freeEndsEqualTwiceComponents inflectionsEqualComponents isSingleArc isWhirl longestHorizontalRunEqualsRowsMinusOne longestOneWayTurnEqualsRows longestVerticalRunEqualsRowsMinusOne tightestTurnsEqualFreeEnds totalTurnsEqualTwiceRowsTimesComponents",
  ],
  [
    "05x03y65635c8c4ca39a9",
    "cornerCount=8 density=1 edgeCount=14 freeEndsEqualTwiceComponents inflectionsEqualComponents isSingleArc isSwirl longestHorizontalRunEqualsRowsMinusOne longestOneWayTurnEqualsTwiceRowsMinusTwo longestVerticalRunEqualsRowsMinusOne tightestTurnsEqualFreeEnds",
  ],
  [
    "04x04y2335635cc29ca339",
    "cornerCount=6 density=1 doubleHorizontalEdgesAreAtLeastColumnsMinusOne edgeCount=15 freeEndsEqualTwiceComponents isBoxes isSingleArc longestHorizontalRunEqualsColumnsMinusOne longestHorizontalRunEqualsRowsMinusOne longestOneWayTurnEqualsTwiceRowsMinusTwo longestOneWayTurnExceedsInflectionsByAtLeastSix longestOneWayTurnExceedsTightestTurnsByAtLeastFour longestVerticalRunEqualsRowsMinusOne tightestTurnsEqualComponents",
  ],
  [
    "02x01y21",
    "density=1 edgeCount=1 freeEndsEqualTwiceComponents isSingleArc longestHorizontalRunEqualsColumnsMinusOne longestOneWayTurnEqualsRowsMinusOne longestOneWayTurnEqualsTwiceRowsMinusTwo longestVerticalRunEqualsRowsMinusOne totalTurnCountIsAtMostTwo",
  ],
  [
    "02x02y0033",
    "density=0.5 doubleHorizontalEdgesAreAtLeastColumnsMinusOne edgeCount=1 freeEndsEqualForks longestHorizontalRunEqualsRowsMinusOne longestVerticalRunEqualsRowsMinusTwo tightestTurnsEqualFreeEnds totalTurnCountIsAtMostTwo",
  ],
];

/** The combined attributes a record holds, spelled as {@link SAMPLE} does. */
function held(attributes: Attributes): string {
  return new CombinedAttributesService()
    .definitions()
    .map(({ metadata }) => metadata.key)
    .toSorted()
    .flatMap((key) => {
      const value = attributes[key];

      if (value === false || value === 0) return [];

      return value === true ? [key] : [`${key}=${value}`];
    })
    .join(" ");
}

/** A held list in {@link held}'s order. */
function sorted(list: string): string {
  return list
    .split(" ")
    .toSorted((first, second) =>
      (first.split("=")[0] ?? "") < (second.split("=")[0] ?? "") ? -1 : 1,
    )
    .join(" ");
}

describe(CombinedAttributesService, () => {
  let service: AttributesService;

  beforeAll(async () => {
    const built = await buildTestingModule(AttributesService, {
      imports: [
        AttributesModule,
        CodeModule,
        ConnectivityModule,
        DiscoveryModule,
        MatrixModule,
      ],
    });
    service = built.module.get(AttributesService, { strict: false });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CombinedAttributesService, {
      providers: [],
    });

    expect(instance).toBeInstanceOf(CombinedAttributesService);
  });

  it.each(SAMPLE)("holds for %s what it held before", (code, expected) => {
    expect(held(service.compute(code))).toBe(sorted(expected));
  });

  it("samples every pattern both held and not", () => {
    const patterns = new CombinedAttributesService()
      .definitions()
      .flatMap(({ metadata }) =>
        metadata.field === "pattern" ? [metadata.key] : [],
      );

    expect(patterns).toHaveLength(18);

    for (const key of patterns) {
      const holders = SAMPLE.filter(([, list]) =>
        list.split(" ").includes(key),
      );

      expect([
        key,
        holders.length > 0,
        holders.length < SAMPLE.length,
      ]).toStrictEqual([key, true, true]);
    }
  });
});
