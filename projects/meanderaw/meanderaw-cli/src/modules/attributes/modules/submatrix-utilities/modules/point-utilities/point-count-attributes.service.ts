import { Injectable } from "@nestjs/common";

import { POINT_COUNTS } from "./point-count-attributes.constants";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../attributes.types";
import type { PointCount } from "./point-count-attributes.types";

/** Provides the evaluators of every count of single points in {@link POINT_COUNTS}. */
@Injectable()
export class PointCountAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** One evaluator per point count, such as `crossCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[] =
    POINT_COUNTS.map((count) => this.evaluator(count));

  // 🔏 Private Methods

  /** Evaluates `count` over a matrix's points. */
  private evaluator({
    isCounted,
    ...metadata
  }: PointCount): AttributeEvaluator<number> {
    return {
      compute: ({ matrix }) => {
        let count = 0;

        for (const row of matrix) {
          for (const point of row) {
            if (isCounted(point)) {
              count += 1;
            }
          }
        }

        return count;
      },
      metadata: {
        ...metadata,
        category: "submatrix",
        submatrix: { columns: 1, rows: 1 },
        valueType: "number",
      },
    };
  }

  // 🌎 Public Methods
}
