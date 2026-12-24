import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { TileCrossingCountAttributeService } from "./tile-crossing-count-attribute.service";

describe(TileCrossingCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: TileCrossingCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(TileCrossingCountAttributeService, {
      imports: [CodeModule, ConnectivityModule, MatrixModule],
      providers: [AttributeContextService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TileCrossingCountAttributeService,
      {
        mocks: [ConnectivityService],
      },
    );

    expect(instance).toBeInstanceOf(TileCrossingCountAttributeService);
  });

  it.each([
    { code: "02x02y65a9", expected: 0, shape: "a closed loop inside the tile" },
    {
      code: "02x02y56a9",
      expected: 1,
      shape: "a zigzag whose only loop closes across the tile boundary",
    },
    {
      code: "03x01y102",
      expected: 1,
      shape: "two stubs joined only across the tile boundary",
    },
    {
      code: "01x03y303",
      expected: 2,
      shape:
        "two rules that each close onto themselves across the tile boundary",
    },
  ])(
    "counts $expected edges crossing the tile boundary in $shape",
    ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    },
  );
});
