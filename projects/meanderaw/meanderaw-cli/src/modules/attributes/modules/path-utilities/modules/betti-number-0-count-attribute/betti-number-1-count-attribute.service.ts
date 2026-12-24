import { Inject, Injectable } from "@nestjs/common";

import { ConnectivityService } from "../connectivity/connectivity.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Counts the independent closed loops of one repeat, the first Betti number $b_1$: edges minus
 * vertices plus components. A loop closed only across the tile boundary still counts.
 */
@Injectable()
export class BettiNumber1CountAttributeService implements AttributeEvaluator<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ConnectivityService)
    private readonly connectivityService: ConnectivityService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `bettiNumber1Count` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<number> = {
    category: "path",
    description:
      "The first Betti number of one repeat's ink read as a graph over the cyclic band: how many independent closed loops it holds, including loops that close only across the tile boundary.",
    formula: String.raw`b_1 = |E| - |V| + b_0`,
    key: "bettiNumber1Count",
    name: "Betti Number 1 Count",
    section: "Measures",
    valueType: "number",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Counts the independent loops of the wrapped repeat graph. */
  public compute(context: AttributeContext): number {
    return this.connectivityService.connectivity(context.matrix).cycles;
  }
}
