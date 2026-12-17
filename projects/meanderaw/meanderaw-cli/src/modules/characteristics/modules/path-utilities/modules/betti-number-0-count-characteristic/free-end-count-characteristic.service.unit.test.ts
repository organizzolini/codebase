import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../characteristic-context/characteristic-context.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { FreeEndCountCharacteristicService } from "./free-end-count-characteristic.service";

describe(FreeEndCountCharacteristicService, () => {
  let contextService: CharacteristicContextService;
  let service: FreeEndCountCharacteristicService;

  beforeAll(async () => {
    const built = await buildTestingModule(FreeEndCountCharacteristicService, {
      imports: [CodeModule, ConnectivityModule, MatrixModule],
      providers: [CharacteristicContextService],
    });

    contextService = await built.module.resolve(CharacteristicContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      FreeEndCountCharacteristicService,
      { mocks: [ConnectivityService] },
    );

    expect(instance).toBeInstanceOf(FreeEndCountCharacteristicService);
  });

  it.each([
    { code: "02x02y65a9", expected: 0, shape: "a closed unit square loop" },
    { code: "03x01y231", expected: 2, shape: "an open path" },
    { code: "03x02y2712b1", expected: 4, shape: "a branching tree" },
    { code: "01x03y000", expected: 0, shape: "three isolated dots" },
    {
      code: "01x01y3",
      expected: 0,
      shape: "a single point whose ink leaves east and returns from the west",
    },
  ])("counts $expected terminating points in $shape", ({ code, expected }) => {
    expect(service.compute(contextService.create(code))).toBe(expected);
  });
});
