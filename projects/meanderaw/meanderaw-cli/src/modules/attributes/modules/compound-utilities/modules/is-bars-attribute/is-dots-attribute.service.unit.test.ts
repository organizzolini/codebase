import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { InkPointCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/ink-point-count-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsDotsAttributeService } from "./is-dots-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsDotsAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsDotsAttributeService, {
      mocks: [InkPointCountAttributeService],
    });

    expect(instance).toBeInstanceOf(IsDotsAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsDotsAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsDotsAttributeService);
    });

    it.each([
      { code: "01x02y00", expected: true, shape: "a bare pair of dots" },
      { code: "01x03y000", expected: true, shape: "three bare dots" },
      { code: "01x04y0000", expected: true, shape: "four bare dots" },
      {
        code: "01x10y3333333333",
        expected: false,
        shape: "a single full line",
      },
      { code: "02x05y1256a96588", expected: false, shape: "an inked arc" },
    ])("reports $expected for $shape ($code)", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const context: AttributeContext = {
      code: { columns: 3, digits: "000000", repeats: 1, rows: 2 },
      columns: 3,
      matrix: [],
      rows: 2,
    };
    const base = {
      inkPointCount: 0,
    };
    const values = { ...base };
    let service: IsDotsAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsDotsAttributeService, {
        providers: [
          {
            provide: InkPointCountAttributeService,
            useValue: { compute: (): number => values.inkPointCount },
          },
        ],
      });

      service = built.instance;
    });

    beforeEach(() => {
      Object.assign(values, base);
    });

    it.each([
      { change: {}, expected: true, reason: "no ink" },
      {
        change: { inkPointCount: 1 },
        expected: false,
        reason: "one inked point",
      },
      {
        change: { inkPointCount: 4 },
        expected: false,
        reason: "several inked points",
      },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
