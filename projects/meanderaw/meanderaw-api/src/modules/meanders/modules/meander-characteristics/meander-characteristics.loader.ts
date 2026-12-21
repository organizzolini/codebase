import { Inject, Injectable, Scope } from "@nestjs/common";
import DataLoader from "dataloader";

import { MeanderCharacteristicsService } from "./meander-characteristics.service";

import type { MeanderCharacteristicValueEntity } from "./meander-characteristic-value.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * A request-scoped DataLoader of the characteristic values each meander
 * holds. Every `load` issued in the same tick shares two queries, however
 * many meanders a page holds.
 */
@Injectable({ scope: Scope.REQUEST })
export class MeanderCharacteristicsLoader {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(MeanderCharacteristicsService)
    private readonly meanderCharacteristicsService: MeanderCharacteristicsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  public readonly byMeanderId = new DataLoader<
    string,
    GraphQLData<MeanderCharacteristicValueEntity>[]
  >(async (meanderIds) =>
    this.meanderCharacteristicsService.findCharacteristicsFor(meanderIds),
  );
}
