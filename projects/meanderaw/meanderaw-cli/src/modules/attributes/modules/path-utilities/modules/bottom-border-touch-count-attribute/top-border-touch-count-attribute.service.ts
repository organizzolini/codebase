import { Inject, Injectable } from "@nestjs/common";

import { PathUtilitiesService } from "../../path-utilities.service";
import { ConnectivityService } from "../connectivity/connectivity.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Counts how many times one repeat's ink touches the top border: the
 * separate runs of inked points along the first row, which sits against the
 * band's top border rule. A row inked all the way around the band is one
 * touch.
 */
@Injectable()
export class TopBorderTouchCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ConnectivityService)
    private readonly connectivityService: ConnectivityService,
    @Inject(PathUtilitiesService)
    private readonly pathUtilitiesService: PathUtilitiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `topBorderTouchCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "path",
    description:
      "The number of separate runs of ink on the first row, the row against the band's top border rule: inked points grouped by the edges joining them along that row, wrapping across the tile boundary.",
    formula: String.raw`\left|\text{runs}(\text{row}_0)\right|`,
    key: "topBorderTouchCount",
    name: "Top Border Touch Count",
    section: "Measures",
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Counts the separate runs of ink on the first row. */
  public compute(context: AttributeContext): number {
    return this.pathUtilitiesService.rowTouchCount(
      this.connectivityService.edges(context.matrix, false),
      0,
    );
  }
}
