import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { BettiNumber0CountAttributeService } from "./betti-number-0-count-attribute.service";

describe(BettiNumber0CountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: BettiNumber0CountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(BettiNumber0CountAttributeService, {
      imports: [CodeModule, ConnectivityModule, MatrixModule],
      providers: [AttributeContextService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      BettiNumber0CountAttributeService,
      {
        mocks: [ConnectivityService],
      },
    );

    expect(instance).toBeInstanceOf(BettiNumber0CountAttributeService);
  });

  it.each([
    { code: "02x02y65a9", expected: 1, shape: "a closed unit square loop" },
    { code: "03x02y2712b1", expected: 1, shape: "a branching tree" },
    { code: "03x01y231", expected: 1, shape: "an open path" },
    { code: "01x03y000", expected: 3, shape: "three isolated dots" },
    {
      code: "03x02y404808",
      expected: 4,
      shape: "two separate bars and two isolated dots",
    },
    {
      code: "01x03y303",
      expected: 3,
      shape:
        "a band of two rules that close only across the tile boundary, with a dot row between them",
    },
  ])(
    "counts $expected connected components in $shape",
    ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    },
  );
});
