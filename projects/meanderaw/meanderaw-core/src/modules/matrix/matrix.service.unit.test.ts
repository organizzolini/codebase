import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CodeService } from "../code/code.service";
import { SymmetryService } from "../symmetry/symmetry.service";
import { TileService } from "../tile/tile.service";

import { MatrixService } from "./matrix.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the matrix service is built with. */
const MODULE_OPTIONS: TestingModuleOptions = {
  providers: [CodeService, SymmetryService, TileService],
};

describe(MatrixService, () => {
  let service: MatrixService;
  let codeService: CodeService;

  beforeAll(async () => {
    const built = await buildTestingModule(MatrixService, MODULE_OPTIONS);

    service = built.instance;
    codeService = await built.module.resolve(CodeService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MatrixService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(MatrixService);
  });

  describe("fromCode", () => {
    it("converts a formatted code string into a 2D matrix", () => {
      const matrix = service.fromCode("02x02y36c9");

      expect(matrix).toHaveLength(2);
      expect(matrix[0]).toHaveLength(2);
      expect(matrix[0]?.[0]).toStrictEqual({
        east: true,
        north: false,
        south: false,
        west: true,
      });
      expect(matrix[0]?.[1]).toStrictEqual({
        east: true,
        north: false,
        south: true,
        west: false,
      });
      expect(matrix[1]?.[0]).toStrictEqual({
        east: false,
        north: true,
        south: true,
        west: false,
      });
      expect(matrix[1]?.[1]).toStrictEqual({
        east: false,
        north: true,
        south: false,
        west: true,
      });
    });

    it("converts a CodeObject object directly into a 2D matrix", () => {
      const parsed = codeService.parse("02x02y36c9");
      const matrix = service.fromCode(parsed);

      expect(matrix).toHaveLength(2);
      expect(matrix[0]).toHaveLength(2);
      expect(matrix[0]?.[0]).toStrictEqual({
        east: true,
        north: false,
        south: false,
        west: true,
      });
    });

    it("converts bare hexadecimal digits with dimensions into a 2D matrix", () => {
      const matrix = service.fromCode("36c9", 2, 2);

      expect(matrix).toHaveLength(2);
      expect(matrix[0]).toHaveLength(2);
      expect(matrix[1]?.[1]).toStrictEqual({
        east: false,
        north: true,
        south: false,
        west: true,
      });
    });
  });
});
