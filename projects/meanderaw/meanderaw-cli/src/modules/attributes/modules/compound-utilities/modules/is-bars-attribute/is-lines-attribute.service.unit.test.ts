// Fragments of hexadecimal meander Codes used as test fixtures, not words.
// cspell:ignore fcfcfcf

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { NorthEdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/north-edge-count-attribute/north-edge-count-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsLinesAttributeService } from "./is-lines-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsLinesAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsLinesAttributeService, {
      mocks: [
        BettiNumber1CountAttributeService,
        NorthEdgeCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsLinesAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsLinesAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsLinesAttributeService);
    });

    it.each([
      { code: "01x02y33", expected: true, shape: "two horizontal lines" },
      { code: "01x03y333", expected: true, shape: "three horizontal lines" },
      { code: "01x04y3333", expected: true, shape: "four horizontal lines" },
      {
        code: "01x09y4fcfcfcf8",
        expected: false,
        shape: "lines broken by verticals",
      },
      { code: "02x05y213356a933", expected: false, shape: "a two-row meander" },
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
      bettiNumber1Count: 2,
      northEdgeCount: 0,
    };
    const values = { ...base };
    let service: IsLinesAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsLinesAttributeService, {
        providers: [
          {
            provide: BettiNumber1CountAttributeService,
            useValue: { compute: (): number => values.bettiNumber1Count },
          },
          {
            provide: NorthEdgeCountAttributeService,
            useValue: { compute: (): number => values.northEdgeCount },
          },
        ],
      });

      service = built.instance;
    });

    beforeEach(() => {
      Object.assign(values, base);
    });

    it.each([
      {
        change: {},
        expected: true,
        reason: "no north ink and one loop per row",
      },
      { change: { northEdgeCount: 1 }, expected: false, reason: "a north arm" },
      {
        change: { bettiNumber1Count: 1 },
        expected: false,
        reason: "fewer loops than rows",
      },
      {
        change: { bettiNumber1Count: 3 },
        expected: false,
        reason: "more loops than rows",
      },
      { change: { bettiNumber1Count: 0 }, expected: false, reason: "no loops" },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
