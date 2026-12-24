import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import {
  MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService,
  MaxMonotonicTurnLengthAttributeService,
} from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { EdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-attribute/edge-count-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";
import { PatternAttributesModule } from "../strand-utilities/pattern-attributes.module";

import { IsParallelAttributeService } from "./is-parallel-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

describe(IsParallelAttributeService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(IsParallelAttributeService, {
      mocks: [
        CompoundUtilitiesService,
        DotCountAttributeService,
        EdgeCountAttributeService,
        MaximumMonotonicTurnLengthAttributeService,
      ],
    });

    expect(instance).toBeInstanceOf(IsParallelAttributeService);
  });

  describe("with the real attribute services", () => {
    let contextService: AttributeContextService;
    let service: IsParallelAttributeService;

    beforeAll(async () => {
      const real = await buildTestingModule(AttributeContextService, {
        imports: [CodeModule, PatternAttributesModule, MatrixModule],
      });

      contextService = real.instance;
      service = await real.module.resolve(IsParallelAttributeService);
    });

    it.each([
      { code: "02x05y1233659a21", expected: true },
      { code: "02x05y1256a96588", expected: true },
      { code: "02x05y1256cca921", expected: true },
      { code: "02x01y21", expected: false },
      { code: "01x09y337b37b33", expected: false },
      { code: "01x11y37b7b7b7b7b", expected: false },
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
      crossCount: 0,
      dotCount: 0,
      edgeCount: 4,
      forkCount: 0,
      maxMonotonicTurnLength: 2,
    };
    const values = { ...base };
    let service: IsParallelAttributeService;

    beforeAll(async () => {
      const built = await buildTestingModule(IsParallelAttributeService, {
        providers: [
          CompoundUtilitiesService,
          {
            provide: CrossCountAttributeService,
            useValue: { compute: (): number => values.crossCount },
          },
          {
            provide: DotCountAttributeService,
            useValue: { compute: (): number => values.dotCount },
          },
          {
            provide: EdgeCountAttributeService,
            useValue: { compute: (): number => values.edgeCount },
          },
          {
            provide: ForkCountAttributeService,
            useValue: { compute: (): number => values.forkCount },
          },
          {
            provide: MaxMonotonicTurnLengthAttributeService,
            useValue: { compute: (): number => values.maxMonotonicTurnLength },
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
        reason: "junction-free dot-free ink with a turn run of two",
        rows: 2,
      },
      {
        change: {},
        columns: 6,
        expected: true,
        reason: "the same reading on a taller band",
        rows: 4,
      },
      {
        change: { forkCount: 1 },
        columns: 3,
        expected: false,
        reason: "a fork",
        rows: 2,
      },
      {
        change: { crossCount: 1 },
        columns: 3,
        expected: false,
        reason: "a cross",
        rows: 2,
      },
      {
        change: { dotCount: 1 },
        columns: 3,
        expected: false,
        reason: "a bare dot",
        rows: 2,
      },
      {
        change: { edgeCount: 0 },
        columns: 3,
        expected: false,
        reason: "no edges",
        rows: 2,
      },
      {
        change: { edgeCount: 1 },
        columns: 3,
        expected: true,
        reason: "a single edge",
        rows: 2,
      },
      {
        change: { maxMonotonicTurnLength: 1 },
        columns: 3,
        expected: false,
        reason: "a turn run of one",
        rows: 2,
      },
      {
        change: { maxMonotonicTurnLength: 3 },
        columns: 3,
        expected: false,
        reason: "a turn run of three",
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
