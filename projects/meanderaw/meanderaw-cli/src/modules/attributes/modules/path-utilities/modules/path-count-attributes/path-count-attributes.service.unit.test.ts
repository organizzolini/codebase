import { beforeAll, describe, expect, it, vi } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { PathUtilitiesModule } from "../../path-utilities.module";
import { PathUtilitiesService } from "../../path-utilities.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { PATH_COUNTS } from "./path-count-attributes.constants";
import { PathCountAttributesService } from "./path-count-attributes.service";

import type { PathCounts } from "./path-count-attributes.types";

/** Drawn Codes, what each one draws, and the counts it pins. */
const FIXTURES: readonly {
  readonly code: string;
  readonly counts: Partial<PathCounts>;
  readonly shape: string;
}[] = [
  {
    code: "01x01y3",
    counts: {
      freeEndCount: 0,
      runningPieceCount: 1,
    },
    shape: "a single point whose ink leaves east and returns from the west",
  },
  {
    code: "01x03y000",
    counts: {
      bettiNumber0Count: 3,
      bettiNumber1Count: 0,
      bottomBorderTouchCount: 0,
      freeEndCount: 0,
      maxMonotonicTurnLength: 0,
      topBorderTouchCount: 0,
      totalTurnCount: 0,
    },
    shape: "three isolated dots",
  },
  {
    code: "01x03y303",
    counts: {
      bettiNumber0Count: 3,
      bettiNumber1Count: 2,
      bottomBorderTouchCount: 1,
      inflectionCount: 0,
      maxMonotonicTurnLength: 0,
      runningPieceCount: 2,
      tightestTurnCount: 0,
      tileCrossingComponentDeltaCount: 0,
      tileCrossingCount: 2,
      tileCrossingCycleCount: 2,
      topBorderTouchCount: 1,
      totalTurnCount: 0,
    },
    shape:
      "a band of two rules that close only across the tile boundary, with a dot row between them",
  },
  {
    code: "02x02y44a9",
    counts: {
      bottomBorderTouchCount: 1,
      topBorderTouchCount: 2,
    },
    shape: "an inverted U standing on the bottom row",
  },
  {
    code: "02x02y56a9",
    counts: {
      bettiNumber1Count: 1,
      bottomBorderTouchCount: 1,
      inflectionCount: 2,
      maxMonotonicTurnLength: 2,
      runningPieceCount: 1,
      tightestTurnCount: 2,
      tileCrossingComponentDeltaCount: 0,
      tileCrossingCount: 1,
      tileCrossingCycleCount: 1,
      topBorderTouchCount: 1,
      totalTurnCount: 4,
    },
    shape: "a square wave whose only loop closes across the tile boundary",
  },
  {
    code: "02x02y6588",
    counts: {
      bottomBorderTouchCount: 2,
      inflectionCount: 0,
      maxMonotonicTurnLength: 2,
      tightestTurnCount: 1,
      topBorderTouchCount: 1,
      totalTurnCount: 2,
    },
    shape: "a U hanging from the top row",
  },
  {
    code: "02x02y65a9",
    counts: {
      bettiNumber0Count: 1,
      bettiNumber1Count: 1,
      bottomBorderTouchCount: 1,
      freeEndCount: 0,
      inflectionCount: 0,
      maxMonotonicTurnLength: 4,
      runningPieceCount: 0,
      tightestTurnCount: 4,
      tileCrossingComponentDeltaCount: 0,
      tileCrossingCount: 0,
      tileCrossingCycleCount: 0,
      topBorderTouchCount: 1,
      totalTurnCount: 4,
    },
    shape: "a closed unit square loop",
  },
  {
    code: "03x01y102",
    counts: {
      tileCrossingComponentDeltaCount: 1,
      tileCrossingCount: 1,
      tileCrossingCycleCount: 0,
    },
    shape: "two stubs joined only across the tile boundary",
  },
  {
    code: "03x01y231",
    counts: {
      bettiNumber0Count: 1,
      bottomBorderTouchCount: 1,
      freeEndCount: 2,
      topBorderTouchCount: 1,
    },
    shape: "an open path",
  },
  {
    code: "03x02y2500a1",
    counts: {
      inflectionCount: 1,
      maxMonotonicTurnLength: 1,
      tightestTurnCount: 0,
      totalTurnCount: 2,
    },
    shape: "a step that turns one way and then the other",
  },
  {
    code: "03x02y2712b1",
    counts: {
      bettiNumber0Count: 1,
      bettiNumber1Count: 0,
      freeEndCount: 4,
    },
    shape: "a branching tree",
  },
  {
    code: "03x02y404808",
    counts: {
      bettiNumber0Count: 4,
    },
    shape: "two separate bars and two isolated dots",
  },
  {
    code: "03x02y650ab1",
    counts: {
      maxMonotonicTurnLength: 3,
      tightestTurnCount: 2,
      totalTurnCount: 3,
    },
    shape:
      "a loop hanging from a junction, which ends the strand at both sides",
  },
  {
    code: "03x02y675888",
    counts: {
      bottomBorderTouchCount: 3,
      inflectionCount: 0,
      maxMonotonicTurnLength: 1,
      tightestTurnCount: 0,
      topBorderTouchCount: 1,
      totalTurnCount: 2,
    },
    shape: "a fork whose two arms each bend down",
  },
  {
    code: "03x03y567def9ab",
    counts: {
      bettiNumber1Count: 4,
    },
    shape:
      "four unit squares sharing walls, two of them closing across the tile boundary",
  },
  {
    code: "03x03y635c29a31",
    counts: {
      inflectionCount: 0,
      maxMonotonicTurnLength: 4,
      tightestTurnCount: 1,
      totalTurnCount: 4,
    },
    shape: "a spiral turning left four times",
  },
];

describe(PathCountAttributesService, () => {
  let contextService: AttributeContextService;
  let pathUtilitiesService: PathUtilitiesService;
  let service: PathCountAttributesService;

  beforeAll(async () => {
    const built = await buildTestingModule(PathCountAttributesService, {
      imports: [
        CodeModule,
        ConnectivityModule,
        MatrixModule,
        PathUtilitiesModule,
      ],
      providers: [AttributeContextService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    pathUtilitiesService = await built.module.resolve(PathUtilitiesService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PathCountAttributesService, {
      mocks: [ConnectivityService, PathUtilitiesService],
    });

    expect(instance).toBeInstanceOf(PathCountAttributesService);
  });

  it("evaluates every path count, each with fixtures", () => {
    const keys = service.evaluators.map(({ metadata }) => metadata.key);
    const pinned = new Set(
      FIXTURES.flatMap(({ counts }) => Object.keys(counts)),
    );

    expect(keys).toStrictEqual(PATH_COUNTS.map(({ key }) => key));
    expect([...pinned].toSorted()).toStrictEqual(keys.toSorted());
  });

  it.each(FIXTURES)("measures $shape", ({ code, counts }) => {
    const context = contextService.create(code);

    expect(
      Object.fromEntries(
        service.evaluators.map(({ compute, metadata }) => [
          metadata.key,
          compute(context),
        ]),
      ),
    ).toMatchObject(counts);
  });

  it("measures a matrix once for all of its counts", () => {
    const strands = vi.spyOn(pathUtilitiesService, "strands");
    const context = contextService.create("02x02y65a9");

    for (const evaluator of service.evaluators) {
      evaluator.compute(context);
    }

    expect(strands).toHaveBeenCalledTimes(1);
  });
});
