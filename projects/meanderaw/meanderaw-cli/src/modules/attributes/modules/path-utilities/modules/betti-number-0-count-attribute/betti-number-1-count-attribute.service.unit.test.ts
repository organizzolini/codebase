import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { BettiNumber1CountAttributeService } from "./betti-number-1-count-attribute.service";

describe(BettiNumber1CountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: BettiNumber1CountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(BettiNumber1CountAttributeService, {
      imports: [CodeModule, ConnectivityModule, MatrixModule],
      providers: [AttributeContextService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      BettiNumber1CountAttributeService,
      {
        mocks: [ConnectivityService],
      },
    );

    expect(instance).toBeInstanceOf(BettiNumber1CountAttributeService);
  });

  it.each([
    { code: "02x02y65a9", expected: 1, shape: "a closed unit square loop" },
    {
      code: "03x03y567def9ab",
      expected: 4,
      shape:
        "four unit squares sharing walls, two of them closing across the tile boundary",
    },
    { code: "03x02y2712b1", expected: 0, shape: "a branching tree" },
    { code: "01x03y000", expected: 0, shape: "three isolated dots" },
    {
      code: "01x03y303",
      expected: 2,
      shape:
        "a band of two rules that close only across the tile boundary, with a dot row between them",
    },
    {
      code: "02x02y56a9",
      expected: 1,
      shape: "a zigzag whose ink closes through its own next repeat",
    },
  ])("counts $expected independent loops in $shape", ({ code, expected }) => {
    expect(service.compute(contextService.create(code))).toBe(expected);
  });
});
