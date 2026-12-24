// Fragments of hexadecimal meander Codes used as test fixtures, not words.
// cspell:ignore ccca ccffcccca

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { DoubleHorizontalEdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-attribute/double-horizontal-edge-count-attribute.service";
import { IsClosedLoopAttributeService } from "../is-closed-loop-attribute/is-closed-loop-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsSnakeAttributeService } from "./is-snake-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsSnakeAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsSnakeAttributeService, {
      mocks: [
        DoubleHorizontalEdgeCountAttributeService,
        IsClosedLoopAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsSnakeAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsSnakeAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsSnakeAttributeService);
    });

    it.each([
      { code: "04x03y356369a5a339", expected: true },
      { code: "04x04y335665ccca9ca339", expected: true },
      { code: "06x04y33563365cc65ca9a9ca33339", expected: true },
      { code: "02x06y56ccffcccca9", expected: false },
      { code: "02x06y213333659a33", expected: false },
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
      doubleHorizontalEdgeCount: 3,
      isClosedLoop: true,
    };
    const values = { ...base };
    let service: IsSnakeAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsSnakeAttributeService, {
        providers: [
          {
            provide: DoubleHorizontalEdgeCountAttributeService,
            useValue: {
              compute: (): number => values.doubleHorizontalEdgeCount,
            },
          },
          {
            provide: IsClosedLoopAttributeService,
            useValue: { compute: (): boolean => values.isClosedLoop },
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
        columns: 4,
        expected: true,
        reason: "a closed loop with columns less one straight points",
        rows: 3,
      },
      {
        change: { doubleHorizontalEdgeCount: 4 },
        columns: 4,
        expected: true,
        reason: "more straight points than the floor",
        rows: 3,
      },
      {
        change: { isClosedLoop: false },
        columns: 4,
        expected: false,
        reason: "not a closed loop",
        rows: 3,
      },
      {
        change: { doubleHorizontalEdgeCount: 2 },
        columns: 4,
        expected: false,
        reason: "one straight point under the floor",
        rows: 3,
      },
      {
        change: { doubleHorizontalEdgeCount: 3 },
        columns: 5,
        expected: false,
        reason: "the floor rising with the column count",
        rows: 3,
      },
      {
        change: { doubleHorizontalEdgeCount: 1 },
        columns: 2,
        expected: true,
        reason: "a two-column band at its floor",
        rows: 3,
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
