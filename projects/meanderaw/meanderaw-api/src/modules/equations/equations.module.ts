import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import {
  AnalyticalAnswersModule,
  AnalyticalIngestModule,
} from "@codebase/persistence";

import { EquationsResolver } from "./equations.resolver";
import { EquationsService } from "./equations.service";

/**
 * Serves the `equation` query from the expression trees
 * `MeanderawDatabaseModule` opens.
 */
@Module({
  controllers: [],
  exports: [EquationsService],
  imports: [
    MeanderawDatabaseModule,
    AnalyticalAnswersModule,
    AnalyticalIngestModule,
  ],
  providers: [EquationsResolver, EquationsService],
})
export class EquationsModule {}
