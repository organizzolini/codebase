import { Inject, Injectable } from "@nestjs/common";

import { DoubleHorizontalEdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-attribute/double-horizontal-edge-count-attribute.service";
import { IsClosedLoopAttributeService } from "../is-closed-loop-attribute/is-closed-loop-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is a snake — one closed loop that runs
 * straight east and west through at least `columns - 1` points.
 */
@Injectable()
export class IsSnakeAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(DoubleHorizontalEdgeCountAttributeService)
    private readonly doubleHorizontalEdgeCountService: DoubleHorizontalEdgeCountAttributeService,
    @Inject(IsClosedLoopAttributeService)
    private readonly isClosedLoopService: IsClosedLoopAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isSnake` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit is a single closed loop with at least columns - 1 straight horizontal points.",
    formula: String.raw`\text{isClosedLoop} \wedge n_{EW} \geq p - 1`,
    key: "isSnake",
    name: "Is Snake",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is one loop stretched along the band. */
  public compute(context: AttributeContext): boolean {
    return (
      this.isClosedLoopService.compute(context) &&
      this.doubleHorizontalEdgeCountService.compute(context) >=
        context.columns - 1
    );
  }
}
