// Fragments of hexadecimal meander Codes used as test fixtures, not words.
// cspell:ignore fffb

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { TileCrossingCountAttributeService } from "../../../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-count-attribute.service";
import { CornerCountAttributeService } from "../../../submatrix-utilities/modules/corner-count-attribute/corner-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../../../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsMeshAttributeService } from "./is-mesh-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsMeshAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsMeshAttributeService, {
      mocks: [
        CornerCountAttributeService,
        CrossCountAttributeService,
        DotCountAttributeService,
        FreeEndCountAttributeService,
        LongestVerticalRunLengthAttributeService,
        TileCrossingCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsMeshAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsMeshAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsMeshAttributeService);
    });

    it.each([
      { code: "01x03y7fb", expected: true, shape: "a one-row grid" },
      { code: "01x04y7ffb", expected: true, shape: "a wider one-row grid" },
      { code: "01x05y7fffb", expected: true, shape: "a widest one-row grid" },
      { code: "01x02y7b", expected: false, shape: "two rows holding no cross" },
      { code: "02x05y12659a3321", expected: false, shape: "a looped meander" },
      { code: "02x05y44a965cc88", expected: false, shape: "a skewed weave" },
    ])("reports $expected for $shape ($code)", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const context: AttributeContext = {
      code: { columns: 3, digits: "000000", repeats: 1, rows: 3 },
      columns: 3,
      matrix: [],
      rows: 3,
    };
    const base = {
      cornerCount: 0,
      crossCount: 1,
      dotCount: 0,
      freeEndCount: 0,
      longestVerticalRunLength: 2,
      tileCrossingCount: 3,
    };
    const values = { ...base };
    let service: IsMeshAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsMeshAttributeService, {
        providers: [
          {
            provide: CornerCountAttributeService,
            useValue: { compute: (): number => values.cornerCount },
          },
          {
            provide: CrossCountAttributeService,
            useValue: { compute: (): number => values.crossCount },
          },
          {
            provide: DotCountAttributeService,
            useValue: { compute: (): number => values.dotCount },
          },
          {
            provide: FreeEndCountAttributeService,
            useValue: { compute: (): number => values.freeEndCount },
          },
          {
            provide: LongestVerticalRunLengthAttributeService,
            useValue: {
              compute: (): number => values.longestVerticalRunLength,
            },
          },
          {
            provide: TileCrossingCountAttributeService,
            useValue: { compute: (): number => values.tileCrossingCount },
          },
        ],
      });

      service = built.instance;
    });

    beforeEach(() => {
      Object.assign(values, base);
    });

    it.each([
      { change: {}, expected: true, reason: "a full grid" },
      { change: { crossCount: 0 }, expected: false, reason: "no cross" },
      { change: { crossCount: 4 }, expected: true, reason: "several crosses" },
      { change: { cornerCount: 1 }, expected: false, reason: "a corner" },
      { change: { freeEndCount: 1 }, expected: false, reason: "a free end" },
      { change: { dotCount: 1 }, expected: false, reason: "a bare dot" },
      {
        change: { tileCrossingCount: 2 },
        expected: false,
        reason: "too few tile crossings",
      },
      {
        change: { tileCrossingCount: 4 },
        expected: false,
        reason: "too many tile crossings",
      },
      {
        change: { longestVerticalRunLength: 1 },
        expected: false,
        reason: "a run two short",
      },
      {
        change: { longestVerticalRunLength: 3 },
        expected: false,
        reason: "a run past the band",
      },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);

      expect(service.compute(context)).toBe(expected);
    });
  });
});
