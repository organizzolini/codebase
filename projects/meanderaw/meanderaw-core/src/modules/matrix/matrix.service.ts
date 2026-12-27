import { Inject, Injectable } from "@nestjs/common";

import { CodeService } from "../code/code.service";

import type { Code, CodeObject } from "../code/code.types";
import type { Matrix } from "./matrix.types";

/** Reads a meander Code as a 2D matrix of points. */
@Injectable()
export class MatrixService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CodeService)
    private readonly codeService: CodeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Converts a meander Code string (self-contained formatted or bare hexadecimal digits with dimensions)
   * or a `CodeObject` into a 2D Matrix indexed as `[row][column]`.
   */
  fromCode(code: Code | CodeObject, rows?: number, columns?: number): Matrix {
    const parsed =
      typeof code === "string"
        ? this.codeService.parse(code, rows, columns)
        : code;
    const rowCount = parsed.rows;
    const columnCount = parsed.columns;

    return Array.from({ length: rowCount }, (_unusedRow, row) =>
      Array.from({ length: columnCount }, (_unusedColumn, column) =>
        this.codeService.directionsAt(parsed, row, column),
      ),
    );
  }
}
