import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { PathUtilitiesService } from "../../path-utilities.service";
import { ConnectivityModule } from "../connectivity/connectivity.module";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { InflectionCountAttributeService } from "./inflection-count-attribute.service";

describe(InflectionCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: InflectionCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(InflectionCountAttributeService, {
      imports: [CodeModule, ConnectivityModule, MatrixModule],
      providers: [AttributeContextService, PathUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      InflectionCountAttributeService,
      {
        mocks: [ConnectivityService, PathUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(InflectionCountAttributeService);
  });

  it.each([
    { code: "02x02y65a9", expected: 0, shape: "a closed unit square loop" },
    { code: "02x02y6588", expected: 0, shape: "a hairpin U-turn" },
    {
      code: "03x02y2500a1",
      expected: 1,
      shape: "a step that turns one way and then the other",
    },
    {
      code: "02x02y56a9",
      expected: 2,
      shape: "a square wave closing across the tile boundary",
    },
    {
      code: "03x02y675888",
      expected: 0,
      shape: "a fork whose two arms each bend down",
    },
    {
      code: "03x03y635c29a31",
      expected: 0,
      shape: "a spiral turning left four times",
    },
    {
      code: "01x03y303",
      expected: 0,
      shape: "two rules closing onto themselves across the tile boundary",
    },
  ])("counts $expected inflections along $shape", ({ code, expected }) => {
    expect(service.compute(contextService.create(code))).toBe(expected);
  });
});
