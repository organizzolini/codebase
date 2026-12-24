// Fragments of hexadecimal meander Codes used as test fixtures, not words.
// cspell:ignore ccca

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import {
  MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService,
  MaxMonotonicTurnLengthAttributeService,
} from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TightestTurnCountAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/tightest-turn-count-attribute.service";
import { TileCrossingComponentDeltaCountAttributeService } from "../../../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-component-delta-count-attribute.service";

import { IsChainAttributeService } from "./is-chain-attribute.service";
import { PatternAttributesModule } from "./pattern-attributes.module";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsChainAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsChainAttributeService, {
      mocks: [
        MaximumMonotonicTurnLengthAttributeService,
        TightestTurnCountAttributeService,
        TileCrossingComponentDeltaCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsChainAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsChainAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsChainAttributeService);
    });

    it.each([
      { code: "06x04y33563361cc25c29a1ca33339", expected: true },
      { code: "05x05y33356635ccc48ccca39ca3339", expected: true },
      { code: "06x06y3333566335ccc61ccccc29ccca339ca33339", expected: true },
      { code: "04x03y35634884a339", expected: false },
      { code: "02x05y44a956a921", expected: false },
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
      maxMonotonicTurnLength: 5,
      tightestTurnCount: 1,
      tileCrossingComponentDeltaCount: 1,
    };
    const values = { ...base };
    let service: IsChainAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsChainAttributeService, {
        providers: [
          {
            provide: MaxMonotonicTurnLengthAttributeService,
            useValue: { compute: (): number => values.maxMonotonicTurnLength },
          },
          {
            provide: TightestTurnCountAttributeService,
            useValue: { compute: (): number => values.tightestTurnCount },
          },
          {
            provide: TileCrossingComponentDeltaCountAttributeService,
            useValue: {
              compute: (): number => values.tileCrossingComponentDeltaCount,
            },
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
        reason: "winding four past the hairpins and one merged component",
      },
      {
        change: { maxMonotonicTurnLength: 4 },
        expected: false,
        reason: "a difference of three",
      },
      {
        change: { maxMonotonicTurnLength: 6 },
        expected: true,
        reason: "a difference of five",
      },
      {
        change: { tightestTurnCount: 2 },
        expected: false,
        reason: "an extra hairpin shrinking the difference to three",
      },
      {
        change: { tileCrossingComponentDeltaCount: 0 },
        expected: false,
        reason: "no components merged at the tile edge",
      },
      {
        change: { tileCrossingComponentDeltaCount: 2 },
        expected: false,
        reason: "two components merged at the tile edge",
      },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
