import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { FreeEndCountAttributeService } from "./free-end-count-attribute.service";

describe(FreeEndCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: FreeEndCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(FreeEndCountAttributeService, {
      imports: [CodeModule, ConnectivityModule, MatrixModule],
      providers: [AttributeContextService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      FreeEndCountAttributeService,
      {
        mocks: [ConnectivityService],
      },
    );

    expect(instance).toBeInstanceOf(FreeEndCountAttributeService);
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
