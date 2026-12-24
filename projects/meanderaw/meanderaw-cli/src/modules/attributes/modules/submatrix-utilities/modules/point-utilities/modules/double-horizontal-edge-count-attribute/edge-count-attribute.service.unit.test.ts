import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { PointUtilitiesService } from "../../point-utilities.service";

import { EdgeCountAttributeService } from "./edge-count-attribute.service";

describe(EdgeCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: EdgeCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(EdgeCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, PointUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EdgeCountAttributeService, {
      mocks: [PointUtilitiesService],
    });

    expect(instance).toBeInstanceOf(EdgeCountAttributeService);
  });

  it.each([
    { code: { columns: 1, digits: "", repeats: 1, rows: 0 }, expected: 0 },
    { code: { columns: 1, digits: "0", repeats: 1, rows: 1 }, expected: 0 },
    { code: { columns: 2, digits: "21", repeats: 1, rows: 1 }, expected: 1 },
    { code: { columns: 2, digits: "2100", repeats: 1, rows: 2 }, expected: 1 },
    { code: { columns: 2, digits: "4080", repeats: 1, rows: 2 }, expected: 1 },
    { code: { columns: 2, digits: "4488", repeats: 1, rows: 2 }, expected: 1 },
    { code: { columns: 2, digits: "40a1", repeats: 1, rows: 2 }, expected: 2 },
    { code: { columns: 2, digits: "44a9", repeats: 1, rows: 2 }, expected: 3 },
    { code: { columns: 2, digits: "65a9", repeats: 1, rows: 2 }, expected: 4 },
    { code: { columns: 2, digits: "9a56", repeats: 1, rows: 2 }, expected: 4 },
    { code: { columns: 1, digits: "7", repeats: 1, rows: 1 }, expected: 1.5 },
    { code: { columns: 1, digits: "f", repeats: 1, rows: 1 }, expected: 2 },
  ])("computes $expected for $code.digits", ({ code, expected }) => {
    expect(service.compute(contextService.create(code))).toBe(expected);
  });
});
