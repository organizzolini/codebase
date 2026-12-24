import { Inject, Injectable } from "@nestjs/common";

import { EastForkCountAttributeService } from "./modules/east-fork-count-attribute/east-fork-count-attribute.service";
import { WestForkCountAttributeService } from "./modules/east-fork-count-attribute/west-fork-count-attribute.service";
import { NorthForkCountAttributeService } from "./modules/north-fork-count-attribute/north-fork-count-attribute.service";
import { SouthForkCountAttributeService } from "./modules/north-fork-count-attribute/south-fork-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Counts every fork of a Code — points whose ink leaves by exactly three
 * arms — as the sum of the four directional fork attributes it
 * injects, rather than by scanning the grid itself.
 */
@Injectable()
export class ForkCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(NorthForkCountAttributeService)
    private readonly northForkCountService: NorthForkCountAttributeService,
    @Inject(SouthForkCountAttributeService)
    private readonly southForkCountService: SouthForkCountAttributeService,
    @Inject(EastForkCountAttributeService)
    private readonly eastForkCountService: EastForkCountAttributeService,
    @Inject(WestForkCountAttributeService)
    private readonly westForkCountService: WestForkCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `forkCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "submatrix",
    description:
      "The number of fork points — ink leaving by exactly three arms — in any of the four orientations.",
    formula: String.raw`n_{\text{N}} + n_{\text{S}} + n_{\text{E}} + n_{\text{W}}`,
    key: "forkCount",
    name: "Fork Count",
    submatrix: { columns: 1, rows: 1 },
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Sums the four directional fork counts over the same context. */
  public compute(context: AttributeContext): number {
    return (
      this.northForkCountService.compute(context) +
      this.southForkCountService.compute(context) +
      this.eastForkCountService.compute(context) +
      this.westForkCountService.compute(context)
    );
  }
}
