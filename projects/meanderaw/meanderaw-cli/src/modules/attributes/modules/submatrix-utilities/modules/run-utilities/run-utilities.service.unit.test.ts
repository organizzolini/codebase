import { beforeAll, describe, expect, it } from "vitest";

import {
  CodeModule,
  MatrixModule,
  MatrixService,
} from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";

import { RunUtilitiesService } from "./run-utilities.service";

import type { Code, CodeObject } from "@codebase/meanderaw-core";

describe(RunUtilitiesService, () => {
  let contextService: AttributeContextService;
  let matrixService: MatrixService;
  let service: RunUtilitiesService;

  /** Every evaluator's value for a Code, by key. */
  function measured(code: Code | CodeObject): Record<string, number> {
    const context = contextService.create(code);

    return Object.fromEntries(
      service.evaluators.map(({ compute, metadata }) => [
        metadata.key,
        compute(context),
      ]),
    );
  }

  beforeAll(async () => {
    const built = await buildTestingModule(RunUtilitiesService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    matrixService = await built.module.resolve(MatrixService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(RunUtilitiesService);

    expect(instance).toBeInstanceOf(RunUtilitiesService);
  });

  describe("evaluators", () => {
    // A Code is first cut to its repeating unit, so "333300" is measured one
    // column wide.
    it.each([
      { columns: 1, digits: "", horizontal: 0, rows: 0, vertical: 0 },
      { columns: 2, digits: "ecf0", horizontal: 1, rows: 2, vertical: 2 },
      { columns: 2, digits: "21", horizontal: 1, rows: 1, vertical: 0 },
      { columns: 2, digits: "4080", horizontal: 0, rows: 2, vertical: 1 },
      { columns: 2, digits: "4488", horizontal: 0, rows: 2, vertical: 1 },
      { columns: 2, digits: "40a1", horizontal: 1, rows: 2, vertical: 1 },
      { columns: 1, digits: "7", horizontal: 1, rows: 1, vertical: 1 },
      { columns: 2, digits: "333300", horizontal: 1, rows: 3, vertical: 0 },
      { columns: 1, digits: "404", horizontal: 0, rows: 3, vertical: 1 },
    ])(
      "measures $horizontal across and $vertical down in $digits",
      ({ columns, digits, horizontal, rows, vertical }) => {
        expect(measured({ columns, digits, repeats: 1, rows })).toStrictEqual({
          longestHorizontalRunLength: horizontal,
          longestVerticalRunLength: vertical,
        });
      },
    );
  });

  describe("longestHorizontalRunLength", () => {
    it("reports zero for an empty matrix", () => {
      expect(service.longestHorizontalRunLength([])).toBe(0);
    });

    it("caps a wrapped run at the column count", () => {
      const matrix = matrixService.fromCode({
        columns: 2,
        digits: "3333",
        repeats: 1,
        rows: 2,
      });

      expect(service.longestHorizontalRunLength(matrix)).toBe(2);
    });

    it("finds the longer of two rows", () => {
      const matrix = matrixService.fromCode({
        columns: 2,
        digits: "ecf0",
        repeats: 1,
        rows: 2,
      });

      expect(service.longestHorizontalRunLength(matrix)).toBe(1);
    });
  });

  describe("longestVerticalRunLength", () => {
    it("reports zero for an empty matrix", () => {
      expect(service.longestVerticalRunLength([])).toBe(0);
    });

    it("never wraps a run across the band's own border rules", () => {
      // A south arm at row 0 and another at row 2, with a bare row 1
      // between them. Vertical runs do not wrap the way east arms do, so
      // the longest run is the lone edge from row 0 to row 1.
      const matrix = matrixService.fromCode({
        columns: 1,
        digits: "404",
        repeats: 1,
        rows: 3,
      });

      expect(service.longestVerticalRunLength(matrix)).toBe(1);
    });

    it("finds the longer of two columns", () => {
      const matrix = matrixService.fromCode({
        columns: 2,
        digits: "ecf0",
        repeats: 1,
        rows: 2,
      });

      expect(service.longestVerticalRunLength(matrix)).toBe(2);
    });
  });
});
