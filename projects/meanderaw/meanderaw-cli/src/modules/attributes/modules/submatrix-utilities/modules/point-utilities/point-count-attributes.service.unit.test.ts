import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";

import { POINT_COUNTS } from "./point-count-attributes.constants";
import { PointCountAttributesService } from "./point-count-attributes.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** Each count's Codes, and how many points it finds in each. */
const FIXTURES = [
  {
    counts: [
      ["04x01yf0f3", 2],
      ["05x01yb7ed0", 0],
    ],
    key: "crossCount",
  },
  {
    counts: [
      ["01x01y0", 1],
      ["03x01y3a5", 0],
      ["04x01y0300", 3],
    ],
    key: "dotCount",
  },
  {
    counts: [
      ["04x01y3303", 3],
      ["04x01yb7bf", 0],
      ["04x01yca60", 0],
    ],
    key: "doubleHorizontalEdgeCount",
  },
  {
    counts: [
      ["01x03ycc0", 2],
      ["04x01y3a50", 0],
      ["04x01yc0de", 1],
    ],
    key: "doubleVerticalEdgeCount",
  },
  {
    counts: [
      ["04x01y1dc4", 0],
      ["04x02y6335a339", 6],
      ["06x01y23ef15", 4],
    ],
    key: "eastEdgeCount",
  },
  {
    counts: [
      ["04x01yb7df", 0],
      ["05x01ye0ec0", 2],
    ],
    key: "eastForkCount",
  },
  {
    counts: [
      ["01x01y0", 0],
      ["01x01y7", 1],
      ["01x01yf", 1],
      ["02x01y21", 2],
      ["02x02y40a1", 3],
      ["02x02y44a9", 4],
      ["02x02y2100", 2],
      ["02x02y4080", 2],
    ],
    key: "inkPointCount",
  },
  {
    counts: [
      ["03x01y965", 0],
      ["03x01ya0a", 2],
      ["04x01yf3eb", 0],
    ],
    key: "northEastCornerCount",
  },
  {
    counts: [
      ["04x01y7430", 0],
      ["04x02y6335a339", 2],
      ["06x01y8cef70", 4],
    ],
    key: "northEdgeCount",
  },
  {
    counts: [
      ["04x01y7edf", 0],
      ["05x01yb0b30", 2],
    ],
    key: "northForkCount",
  },
  {
    counts: [
      ["03x01y909", 2],
      ["03x01ya65", 0],
      ["04x01yb3fd", 0],
    ],
    key: "northWestCornerCount",
  },
  {
    counts: [
      ["03x01y7ef", 0],
      ["03x01y606", 2],
      ["03x01ya95", 0],
    ],
    key: "southEastCornerCount",
  },
  {
    counts: [
      ["04x01yb832", 0],
      ["04x02y6335a339", 2],
      ["06x01y4cdf8b", 4],
    ],
    key: "southEdgeCount",
  },
  {
    counts: [
      ["05x01y70730", 2],
      ["05x01yb3edf", 0],
    ],
    key: "southForkCount",
  },
  {
    counts: [
      ["03x01y7df", 0],
      ["03x01y505", 2],
      ["03x01ya96", 0],
    ],
    key: "southWestCornerCount",
  },
  {
    counts: [
      ["04x01y2ec8", 0],
      ["04x02y6335a339", 6],
      ["06x01y13df2e", 4],
    ],
    key: "westEdgeCount",
  },
  {
    counts: [
      ["04x01yb7ef", 0],
      ["05x01yd0dc0", 2],
    ],
    key: "westForkCount",
  },
] as const;

/** What the service is built with. */
const MODULE_OPTIONS: TestingModuleOptions = {
  imports: [CodeModule, MatrixModule],
  providers: [AttributeContextService],
};

describe(PointCountAttributesService, () => {
  let contextService: AttributeContextService;
  let service: PointCountAttributesService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      PointCountAttributesService,
      MODULE_OPTIONS,
    );

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PointCountAttributesService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(PointCountAttributesService);
  });

  it("evaluates every point count, each with fixtures", () => {
    const keys = service.evaluators.map(({ metadata }) => metadata.key);

    expect(keys).toStrictEqual(POINT_COUNTS.map(({ key }) => key));
    expect(keys.toSorted()).toStrictEqual(
      FIXTURES.map(({ key }) => key).toSorted(),
    );
  });

  it("counts nothing in an empty matrix", () => {
    const context = {
      ...contextService.create("01x01y0"),
      matrix: [],
    };

    expect(
      service.evaluators.map((evaluator) => evaluator.compute(context)),
    ).toStrictEqual(POINT_COUNTS.map(() => 0));
  });

  it.each(FIXTURES)("counts $key", ({ counts, key }) => {
    const evaluator = service.evaluators.find(
      ({ metadata }) => metadata.key === key,
    );

    expect(
      counts.map(([code]) => [
        code,
        evaluator?.compute(contextService.create(code)),
      ]),
    ).toStrictEqual(counts);
  });
});
