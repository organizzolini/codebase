// Fragments of hexadecimal meander Codes used as test fixtures, not words.
// cspell:ignore ccffcca

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import {
  MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService,
  MaxMonotonicTurnLengthAttributeService,
} from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TightestTurnCountAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/tightest-turn-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsSwirlAttributeService } from "./is-swirl-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsSwirlAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsSwirlAttributeService, {
      mocks: [
        BettiNumber1CountAttributeService,
        CompoundUtilitiesService,
        FreeEndCountAttributeService,
        MaximumMonotonicTurnLengthAttributeService,
        TightestTurnCountAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsSwirlAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsSwirlAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsSwirlAttributeService);
    });

    it.each([
      { code: "05x03y65635c8c4ca39a9", expected: true },
      { code: "07x04y6356335c4cc65cca9cc8ca339a39", expected: true },
      { code: "10x03y6356565635c4c8cc8c4ca9a39a39a9", expected: true },
      { code: "01x10y37b7b7b7b3", expected: false },
      { code: "02x05y56ccffcca9", expected: false },
    ])("reports $expected for $code", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const makeContext = (rows: number, columns: number): AttributeContext => ({
      code: { columns, digits: "000000", repeats: 1, rows },
      columns,
      matrix: [],
      rows,
    });
    const base = {
      bettiNumber1Count: 0,
      crossCount: 0,
      forkCount: 0,
      freeEndCount: 2,
      maxMonotonicTurnLength: 6,
      tightestTurnCount: 2,
    };
    const values = { ...base };
    let service: IsSwirlAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsSwirlAttributeService, {
        providers: [
          CompoundUtilitiesService,
          {
            provide: BettiNumber1CountAttributeService,
            useValue: { compute: (): number => values.bettiNumber1Count },
          },
          {
            provide: CrossCountAttributeService,
            useValue: { compute: (): number => values.crossCount },
          },
          {
            provide: ForkCountAttributeService,
            useValue: { compute: (): number => values.forkCount },
          },
          {
            provide: FreeEndCountAttributeService,
            useValue: { compute: (): number => values.freeEndCount },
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
        columns: 3,
        expected: true,
        reason: "a four-row spiral of six turns",
        rows: 4,
      },
      {
        change: { maxMonotonicTurnLength: 4 },
        columns: 3,
        expected: true,
        reason: "a three-row spiral at the four-turn floor",
        rows: 3,
      },
      {
        change: { maxMonotonicTurnLength: 8 },
        columns: 3,
        expected: true,
        reason: "a five-row spiral of eight turns",
        rows: 5,
      },
      {
        change: { forkCount: 1 },
        columns: 3,
        expected: false,
        reason: "a fork",
        rows: 4,
      },
      {
        change: { crossCount: 1 },
        columns: 3,
        expected: false,
        reason: "a cross",
        rows: 4,
      },
      {
        change: { bettiNumber1Count: 1 },
        columns: 3,
        expected: false,
        reason: "a cycle",
        rows: 4,
      },
      {
        change: { maxMonotonicTurnLength: 2 },
        columns: 3,
        expected: false,
        reason: "two rows below the four-turn floor",
        rows: 2,
      },
      {
        change: { maxMonotonicTurnLength: 5 },
        columns: 3,
        expected: false,
        reason: "one turn under two per row less two",
        rows: 4,
      },
      {
        change: { maxMonotonicTurnLength: 7 },
        columns: 3,
        expected: false,
        reason: "one turn over two per row less two",
        rows: 4,
      },
      {
        change: { maxMonotonicTurnLength: 6 },
        columns: 3,
        expected: false,
        reason: "a six-turn run on five rows",
        rows: 5,
      },
      {
        change: { tightestTurnCount: 1 },
        columns: 3,
        expected: false,
        reason: "fewer hairpins than free ends",
        rows: 4,
      },
      {
        change: { tightestTurnCount: 3 },
        columns: 3,
        expected: false,
        reason: "more hairpins than free ends",
        rows: 4,
      },
    ])(
      "reports $expected for $reason",
      ({ change, columns, expected, rows }) => {
        Object.assign(values, change);

        expect(service.compute(makeContext(rows, columns))).toBe(expected);
      },
    );
  });
});
