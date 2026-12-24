import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { TileCrossingComponentDeltaCountAttributeService } from "./tile-crossing-component-delta-count-attribute.service";

describe(TileCrossingComponentDeltaCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: TileCrossingComponentDeltaCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      TileCrossingComponentDeltaCountAttributeService,
      {
        imports: [CodeModule, ConnectivityModule, MatrixModule],
        providers: [AttributeContextService],
      },
    );

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TileCrossingComponentDeltaCountAttributeService,
      {
        mocks: [ConnectivityService],
      },
    );

    expect(instance).toBeInstanceOf(
      TileCrossingComponentDeltaCountAttributeService,
    );
  });

  it.each([
    { code: "02x02y65a9", expected: 0, shape: "a closed loop inside the tile" },
    {
      code: "02x02y56a9",
      expected: 0,
      shape: "a zigzag whose only loop closes across the tile boundary",
    },
    {
      code: "03x01y102",
      expected: 1,
      shape: "two stubs joined only across the tile boundary",
    },
    {
      code: "01x03y303",
      expected: 0,
      shape:
        "two rules that each close onto themselves across the tile boundary",
    },
  ])(
    "counts $expected components merged by the tile boundary in $shape",
    ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    },
  );
});
