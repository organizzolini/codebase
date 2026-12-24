import { Inject, Injectable } from "@nestjs/common";

import { NorthEastCornerCountAttributeService } from "./modules/north-east-corner-count-attribute/north-east-corner-count-attribute.service";
import { NorthWestCornerCountAttributeService } from "./modules/north-east-corner-count-attribute/north-west-corner-count-attribute.service";
import { SouthEastCornerCountAttributeService } from "./modules/south-east-corner-count-attribute/south-east-corner-count-attribute.service";
import { SouthWestCornerCountAttributeService } from "./modules/south-east-corner-count-attribute/south-west-corner-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Counts every corner of a Code — points whose ink turns through two
 * perpendicular arms and leaves by no other — as the sum of the four
 * directional corner attributes it injects, rather than by scanning
 * the grid itself.
 */
@Injectable()
export class CornerCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(NorthEastCornerCountAttributeService)
    private readonly northEastCornerCountService: NorthEastCornerCountAttributeService,
    @Inject(NorthWestCornerCountAttributeService)
    private readonly northWestCornerCountService: NorthWestCornerCountAttributeService,
    @Inject(SouthEastCornerCountAttributeService)
    private readonly southEastCornerCountService: SouthEastCornerCountAttributeService,
    @Inject(SouthWestCornerCountAttributeService)
    private readonly southWestCornerCountService: SouthWestCornerCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `cornerCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "submatrix",
    description:
      "The number of corner points — ink turning through exactly two perpendicular arms — in any of the four orientations.",
    formula: String.raw`n_{\text{NE}} + n_{\text{NW}} + n_{\text{SE}} + n_{\text{SW}}`,
    key: "cornerCount",
    name: "Corner Count",
    submatrix: { columns: 1, rows: 1 },
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Sums the four directional corner counts over the same context. */
  public compute(context: AttributeContext): number {
    return (
      this.northEastCornerCountService.compute(context) +
      this.northWestCornerCountService.compute(context) +
      this.southEastCornerCountService.compute(context) +
      this.southWestCornerCountService.compute(context)
    );
  }
}
