import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";
import { CodeModule, DrawingModule } from "@codebase/meanderaw-core";
import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeandersResolver } from "./meanders.resolver";
import { MeandersService } from "./meanders.service";
import { MeanderAggregateModule } from "./modules/meander-aggregate/meander-aggregate.module";
import { MeanderCharacteristicsModule } from "./modules/meander-characteristics/meander-characteristics.module";
import { MeanderFilterModule } from "./modules/meander-filter/meander-filter.module";
import { MeanderQueryModule } from "./modules/meander-query/meander-query.module";
import { MeanderSortModule } from "./modules/meander-sort/meander-sort.module";

/**
 * Serves the `meanders` query from the tables `MeanderawDatabaseModule` opens,
 * and each meander's drawing through `meanderaw-core`.
 */
@Module({
  controllers: [],
  exports: [MeanderAggregateModule, MeanderFilterModule, MeandersService],
  imports: [
    CodeModule,
    DrawingModule,
    GraphqlServerModule,
    MeanderAggregateModule,
    MeanderCharacteristicsModule,
    MeanderFilterModule,
    MeanderQueryModule,
    MeanderSortModule,
    MeanderawDatabaseModule,
  ],
  providers: [MeandersResolver, MeandersService],
})
export class MeandersModule {}
