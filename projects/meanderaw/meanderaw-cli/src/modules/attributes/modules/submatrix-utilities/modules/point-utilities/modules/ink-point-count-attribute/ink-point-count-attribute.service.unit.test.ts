import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { PointUtilitiesService } from "../../point-utilities.service";

import { InkPointCountAttributeService } from "./ink-point-count-attribute.service";

describe(InkPointCountAttributeService, () => {
  let contextService: AttributeContextService;
  let service: InkPointCountAttributeService;

  beforeAll(async () => {
    const built = await buildTestingModule(InkPointCountAttributeService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, PointUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      InkPointCountAttributeService,
      {
        mocks: [PointUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(InkPointCountAttributeService);
  });

  it.each([
    { code: { columns: 1, digits: "", repeats: 1, rows: 0 }, expected: 0 },
    { code: { columns: 1, digits: "0", repeats: 1, rows: 1 }, expected: 0 },
    { code: { columns: 2, digits: "21", repeats: 1, rows: 1 }, expected: 2 },
    { code: { columns: 2, digits: "2100", repeats: 1, rows: 2 }, expected: 2 },
    { code: { columns: 2, digits: "4080", repeats: 1, rows: 2 }, expected: 2 },
    { code: { columns: 2, digits: "40a1", repeats: 1, rows: 2 }, expected: 3 },
    { code: { columns: 2, digits: "44a9", repeats: 1, rows: 2 }, expected: 4 },
    { code: { columns: 1, digits: "7", repeats: 1, rows: 1 }, expected: 1 },
    { code: { columns: 1, digits: "f", repeats: 1, rows: 1 }, expected: 1 },
  ])("computes $expected for $code.digits", ({ code, expected }) => {
    expect(service.compute(contextService.create(code))).toBe(expected);
  });
});
