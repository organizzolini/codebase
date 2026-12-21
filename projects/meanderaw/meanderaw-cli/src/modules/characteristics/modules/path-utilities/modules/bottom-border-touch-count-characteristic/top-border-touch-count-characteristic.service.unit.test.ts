import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../characteristic-context/characteristic-context.service";
import { PathUtilitiesService } from "../../path-utilities.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { TopBorderTouchCountCharacteristicService } from "./top-border-touch-count-characteristic.service";

describe(TopBorderTouchCountCharacteristicService, () => {
  let contextService: CharacteristicContextService;
  let service: TopBorderTouchCountCharacteristicService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      TopBorderTouchCountCharacteristicService,
      {
        imports: [CodeModule, ConnectivityModule, MatrixModule],
        providers: [CharacteristicContextService, PathUtilitiesService],
      },
    );

    contextService = await built.module.resolve(CharacteristicContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TopBorderTouchCountCharacteristicService,
      { mocks: [ConnectivityService, PathUtilitiesService] },
    );

    expect(instance).toBeInstanceOf(TopBorderTouchCountCharacteristicService);
  });

  it.each([
    { code: "02x02y65a9", expected: 1, shape: "a closed unit square loop" },
    { code: "02x02y6588", expected: 1, shape: "a U hanging from the top row" },
    {
      code: "02x02y44a9",
      expected: 2,
      shape: "an inverted U standing on the bottom row",
    },
    {
      code: "02x02y56a9",
      expected: 1,
      shape: "a square wave closing across the tile boundary",
    },
    {
      code: "03x02y675888",
      expected: 1,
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
    "counts $expected touches of the top border in $shape",
    ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    },
  );
});
