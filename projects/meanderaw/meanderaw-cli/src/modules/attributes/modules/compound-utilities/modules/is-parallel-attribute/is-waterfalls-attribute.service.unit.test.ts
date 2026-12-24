import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import {
  MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService,
  MaxMonotonicTurnLengthAttributeService,
} from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { IsSingleArcAttributeService } from "../is-closed-loop-attribute/is-single-arc-attribute.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsWaterfallsAttributeService } from "./is-waterfalls-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsWaterfallsAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      IsWaterfallsAttributeService,
      {
        mocks: [
          IsSingleArcAttributeService,
          MaximumMonotonicTurnLengthAttributeService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(IsWaterfallsAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsWaterfallsAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsWaterfallsAttributeService);
    });

    it.each([
      { code: "03x04y23535a5a3a31", expected: true },
      { code: "04x03y2335335a31a3", expected: true },
      { code: "06x02y23333533331a", expected: true },
      { code: "02x01y21", expected: false },
      { code: "02x05y2156cca921", expected: false },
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
      isSingleArc: true,
      maxMonotonicTurnLength: 1,
    };
    const values = { ...base };
    let service: IsWaterfallsAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsWaterfallsAttributeService, {
        providers: [
          {
            provide: IsSingleArcAttributeService,
            useValue: { compute: (): boolean => values.isSingleArc },
          },
          {
            provide: MaxMonotonicTurnLengthAttributeService,
            useValue: {
              compute: (): number => values.maxMonotonicTurnLength,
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
        columns: 3,
        expected: true,
        reason: "a single arc that alternates every turn",
        rows: 2,
      },
      {
        change: { isSingleArc: false },
        columns: 3,
        expected: false,
        reason: "not a single arc",
        rows: 2,
      },
      {
        change: { maxMonotonicTurnLength: 0 },
        columns: 3,
        expected: false,
        reason: "a turn run of zero",
        rows: 2,
      },
      {
        change: { maxMonotonicTurnLength: 2 },
        columns: 3,
        expected: false,
        reason: "a turn run of two",
        rows: 2,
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
