import { Inject, Injectable } from "@nestjs/common";

import { ConnectivityService } from "../connectivity/connectivity.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Counts the points where one repeat's ink terminates, vertices of degree one in the
 * cyclic-band graph. An edge is claimed by either end.
 */
@Injectable()
export class FreeEndCountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ConnectivityService)
    private readonly connectivityService: ConnectivityService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `freeEndCount` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "path",
    description:
      "The number of points where the ink terminates — vertices of degree one in the repeat graph over the cyclic band. A single-column point wrapping onto itself leaves both ways, so it is no free end.",
    formula: String.raw`\left|\{\, v \in V : \deg(v) = 1 \,\}\right|`,
    key: "freeEndCount",
    name: "Free End Count",
    section: "Measures",
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Counts the degree-one vertices of the wrapped repeat graph. */
  public compute(context: AttributeContext): number {
    return this.connectivityService.connectivity(context.matrix).freeEnds;
  }
}
