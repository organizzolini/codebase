import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { PointUtilitiesService } from "../../point-utilities.service";

import { DensityAttributeService } from "./density-attribute.service";
import { InkPointCountAttributeService } from "./ink-point-count-attribute.service";

import type { AttributeContext } from "../../../../../../attributes.types";

describe(DensityAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DensityAttributeService, {
      mocks: [InkPointCountAttributeService],
    });

    expect(instance).toBeInstanceOf(DensityAttributeService);
  });

  describe("with the real ink point count service", () => {
    let contextService: AttributeContextService;
    let service: DensityAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(DensityAttributeService, {
        imports: [CodeModule, MatrixModule],
        providers: [
          AttributeContextService,
          InkPointCountAttributeService,
          PointUtilitiesService,
        ],
      });

      contextService = await built.module.resolve(AttributeContextService);
      service = built.instance;
    });

    it.each([
      { code: { columns: 1, digits: "0", repeats: 1, rows: 1 }, expected: 0 },
      { code: { columns: 2, digits: "21", repeats: 1, rows: 1 }, expected: 1 },
      {
        code: { columns: 2, digits: "2100", repeats: 1, rows: 2 },
        expected: 0.5,
      },
      {
        code: { columns: 2, digits: "4080", repeats: 1, rows: 2 },
        expected: 0.5,
      },
      {
        code: { columns: 2, digits: "40a1", repeats: 1, rows: 2 },
        expected: 0.75,
      },
      {
        code: { columns: 2, digits: "4488", repeats: 1, rows: 2 },
        expected: 1,
      },
      {
        code: { columns: 2, digits: "44a9", repeats: 1, rows: 2 },
        expected: 1,
      },
      {
        code: { columns: 2, digits: "65a9", repeats: 1, rows: 2 },
        expected: 1,
      },
      {
        code: { columns: 2, digits: "9a56", repeats: 1, rows: 2 },
        expected: 1,
      },
      { code: { columns: 1, digits: "7", repeats: 1, rows: 1 }, expected: 1 },
      { code: { columns: 1, digits: "f", repeats: 1, rows: 1 }, expected: 1 },
    ])("computes $expected for $code.digits", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with a mocked ink point count service", () => {
    const context: AttributeContext = {
      code: { columns: 2, digits: "0000", repeats: 1, rows: 2 },
      columns: 2,
      matrix: [],
      rows: 2,
    };
    let service: DensityAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(DensityAttributeService, {
        providers: [
          {
            provide: InkPointCountAttributeService,
            useValue: { compute: (): number => 2 },
          },
        ],
      });

      service = built.instance;
    });

    it("divides the injected ink point count by the total point count", () => {
      expect(service.compute(context)).toBe(0.5);
    });
  });

  it("reports zero density for a Code with no points", async () => {
    const context: AttributeContext = {
      code: { columns: 1, digits: "", repeats: 1, rows: 0 },
      columns: 1,
      matrix: [],
      rows: 0,
    };

    const { instance: service } = await buildTestingModule(
      DensityAttributeService,
      {
        providers: [
          {
            provide: InkPointCountAttributeService,
            useValue: { compute: (): number => 0 },
          },
        ],
      },
    );

    expect(service.compute(context)).toBe(0);
  });
});
