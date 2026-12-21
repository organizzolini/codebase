import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderCharacteristicsLoader } from "./meander-characteristics.loader";
import { MeanderCharacteristicsResolver } from "./meander-characteristics.resolver";
import { MeanderCharacteristicsService } from "./meander-characteristics.service";

/**
 * Serves the characteristic values each meander holds, loaded for a whole page
 * in two reads.
 */
@Module({
  controllers: [],
  exports: [MeanderCharacteristicsLoader, MeanderCharacteristicsService],
  imports: [MeanderawDatabaseModule],
  providers: [
    MeanderCharacteristicsLoader,
    MeanderCharacteristicsResolver,
    MeanderCharacteristicsService,
  ],
})
export class MeanderCharacteristicsModule {}
