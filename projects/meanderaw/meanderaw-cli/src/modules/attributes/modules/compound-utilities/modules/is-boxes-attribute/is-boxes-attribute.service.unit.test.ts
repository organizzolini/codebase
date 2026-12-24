// Fragments of hexadecimal meander Codes used as test fixtures, not words.
// cspell:ignore ccca

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { InflectionCountAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.service";
import {
  MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService,
  MaxMonotonicTurnLengthAttributeService,
} from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TightestTurnCountAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/tightest-turn-count-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsBoxesAttributeService } from "./is-boxes-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsBoxesAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsBoxesAttributeService, {
      mocks: [
        BettiNumber0CountAttributeService,
        InflectionCountAttributeService,
        MaximumMonotonicTurnLengthAttributeService,
        TightestTurnCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsBoxesAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsBoxesAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsBoxesAttributeService);
    });

    it.each([
      { code: "04x04y2335635cc29ca339", expected: true },
      { code: "05x05y233356335cc61ccca39ca3339", expected: true },
      { code: "06x06y23333563335cc635cccc29ccca339ca33339", expected: true },
      { code: "03x04y23535a396239", expected: false },
      { code: "02x05y449a65cc88", expected: false },
      { code: "02x06y3333333356a9", expected: false },
    ])("reports $expected for $code", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const context: AttributeContext = {
      code: { columns: 4, digits: "0000000000000000", repeats: 1, rows: 4 },
      columns: 4,
      matrix: [],
      rows: 4,
    };
    const base = {
      bettiNumber0Count: 1,
      inflectionCount: 0,
      maxMonotonicTurnLength: 6,
      tightestTurnCount: 1,
    };
    const values = { ...base };
    let service: IsBoxesAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsBoxesAttributeService, {
        providers: [
          {
            provide: BettiNumber0CountAttributeService,
            useValue: { compute: (): number => values.bettiNumber0Count },
          },
          {
            provide: InflectionCountAttributeService,
            useValue: { compute: (): number => values.inflectionCount },
          },
          {
            provide: MaxMonotonicTurnLengthAttributeService,
            useValue: { compute: (): number => values.maxMonotonicTurnLength },
          },
          {
            provide: TightestTurnCountAttributeService,
            useValue: { compute: (): number => values.tightestTurnCount },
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
        reason: "winding exceeds inflections by six, one hairpin per component",
      },
      {
        change: { inflectionCount: 3, maxMonotonicTurnLength: 9 },
        expected: true,
        reason: "a difference of six with inflections",
      },
      {
        change: { maxMonotonicTurnLength: 5 },
        expected: false,
        reason: "a difference of five",
      },
      {
        change: { inflectionCount: 1 },
        expected: false,
        reason: "an extra inflection shrinking the difference to five",
      },
      {
        change: { maxMonotonicTurnLength: 7 },
        expected: true,
        reason: "a difference of seven",
      },
      {
        change: { bettiNumber0Count: 2 },
        expected: false,
        reason: "fewer hairpins than components",
      },
      {
        change: { tightestTurnCount: 2 },
        expected: false,
        reason: "more hairpins than components",
      },
      {
        change: { bettiNumber0Count: 2, tightestTurnCount: 2 },
        expected: true,
        reason: "two components with two hairpins",
      },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
