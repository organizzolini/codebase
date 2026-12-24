import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { LongestHorizontalRunLengthAttributeService } from "../../../submatrix-utilities/modules/run-utilities/longest-horizontal-run-length-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../../../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";

import { IsDoubleChainAttributeService } from "./is-double-chain-attribute.service";
import { PatternAttributesModule } from "./pattern-attributes.module";
import { StrandUtilitiesService } from "./strand-utilities.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsDoubleChainAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      IsDoubleChainAttributeService,
      {
        mocks: [
          BettiNumber1CountAttributeService,
          CompoundUtilitiesService,
          LongestHorizontalRunLengthAttributeService,
          LongestVerticalRunLengthAttributeService,
          StrandUtilitiesService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(IsDoubleChainAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsDoubleChainAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsDoubleChainAttributeService);
    });

    it.each([
      { code: "04x03y35634884a339", expected: true, shape: "a double chain" },
      {
        code: "06x04y33563361cc25c29a1ca33339",
        expected: true,
        shape: "a four-row double chain",
      },
      { code: "04x03y356369a5a339", expected: false, shape: "a closed loop" },
      { code: "04x03y6354c48c8a39", expected: false, shape: "a clasp" },
    ])("reports $expected for $shape ($code)", ({ code, expected }) => {
      expect(service.compute(contextService.create(code))).toBe(expected);
    });
  });

  describe("with mocked attribute services", () => {
    const base = {
      bettiNumber1Count: 0,
      columns: 6,
      crossCount: 0,
      forkCount: 0,
      isWrappingReversal: true,
      longestHorizontalRunLength: 5,
      longestVerticalRunLength: 2,
      rows: 4,
      strandEnds: 2,
    };
    const values = { ...base };
    let service: IsDoubleChainAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsDoubleChainAttributeService, {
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
            provide: LongestHorizontalRunLengthAttributeService,
            useValue: {
              compute: (): number => values.longestHorizontalRunLength,
            },
          },
          {
            provide: LongestVerticalRunLengthAttributeService,
            useValue: {
              compute: (): number => values.longestVerticalRunLength,
            },
          },
          {
            provide: StrandUtilitiesService,
            useValue: {
              hasStrandEnds: (
                ...[, strands]: readonly [AttributeContext, number]
              ): boolean => strands === values.strandEnds,
              isWrappingReversal: (): boolean => values.isWrappingReversal,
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
        reason: "two wrapping strands at pitch 2 rows - 2",
      },
      { change: { strandEnds: 1 }, expected: false, reason: "one strand" },
      { change: { strandEnds: 3 }, expected: false, reason: "three strands" },
      { change: { forkCount: 1 }, expected: false, reason: "a fork" },
      { change: { crossCount: 1 }, expected: false, reason: "a cross" },
      { change: { bettiNumber1Count: 1 }, expected: false, reason: "a cycle" },
      {
        change: { columns: 8, longestHorizontalRunLength: 7 },
        expected: false,
        reason: "pitch 2 rows",
      },
      {
        change: { isWrappingReversal: false },
        expected: false,
        reason: "no wrapping reversal",
      },
      {
        change: { longestHorizontalRunLength: 6 },
        expected: false,
        reason: "a full-width horizontal run",
      },
      {
        change: { longestVerticalRunLength: 3 },
        expected: false,
        reason: "a vertical run of rows - 1",
      },
      {
        change: { longestVerticalRunLength: 1 },
        expected: false,
        reason: "a vertical run of rows - 3",
      },
      {
        change: { longestVerticalRunLength: 0 },
        expected: false,
        reason: "no vertical run",
      },
    ])("reports $expected for $reason", ({ change, expected }) => {
      Object.assign(values, change);
      const { columns, rows } = values;
      const context: AttributeContext = {
        code: { columns, digits: "0".repeat(rows * columns), repeats: 1, rows },
        columns,
        matrix: [],
        rows,
      };

      expect(service.compute(context)).toBe(expected);
    });
  });
});
