import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { PathUtilitiesService } from "../../path-utilities.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { BottomBorderTouchCountAttributeService } from "./bottom-border-touch-count-attribute.service";

describe(BottomBorderTouchCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: BottomBorderTouchCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      BottomBorderTouchCountAttributeService,
      {
        imports: [CodeModule, ConnectivityModule, MatrixModule],
        providers: [AttributeContextService, PathUtilitiesService],
      },
    );

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      BottomBorderTouchCountAttributeService,
      {
        mocks: [ConnectivityService, PathUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(BottomBorderTouchCountAttributeService);
  });

  it.each([
    { code: "02x02y65a9", expected: 1, shape: "a closed unit square loop" },
    { code: "02x02y6588", expected: 2, shape: "a U hanging from the top row" },
    {
      code: "02x02y44a9",
      expected: 1,
      shape: "an inverted U standing on the bottom row",
    },
    {
      code: "02x02y56a9",
      expected: 1,
      shape: "a square wave closing across the tile boundary",
    },
    {
      code: "03x02y675888",
      expected: 3,
      shape: "a fork whose two arms each bend down",
    },
    {
      code: "01x03y303",
      expected: 1,
      shape: "two rules closing onto themselves across the tile boundary",
    },
    { code: "03x01y231", expected: 1, shape: "a single-row path" },
    { code: "01x03y000", expected: 0, shape: "three isolated dots" },
  ])(
    "counts $expected touches of the bottom border in $shape",
    ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    },
  );
});
