import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../characteristic-context/characteristic-context.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { TileCrossingCycleCountCharacteristicService } from "./tile-crossing-cycle-count-characteristic.service";

describe(TileCrossingCycleCountCharacteristicService, () => {
  let contextService: CharacteristicContextService;
  let service: TileCrossingCycleCountCharacteristicService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      TileCrossingCycleCountCharacteristicService,
      {
        imports: [CodeModule, ConnectivityModule, MatrixModule],
        providers: [CharacteristicContextService],
      },
    );

    contextService = await built.module.resolve(CharacteristicContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TileCrossingCycleCountCharacteristicService,
      { mocks: [ConnectivityService] },
    );

    expect(instance).toBeInstanceOf(
      TileCrossingCycleCountCharacteristicService,
    );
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
      expected: 0,
      shape: "two stubs joined only across the tile boundary",
    },
    {
      code: "01x03y303",
      expected: 2,
      shape:
        "two rules that each close onto themselves across the tile boundary",
    },
  ])(
    "counts $expected loops closed by the tile boundary in $shape",
    ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    },
  );
});
