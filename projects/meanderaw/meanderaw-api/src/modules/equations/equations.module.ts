import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import {
  AnalyticalAnswersModule,
  AnalyticalIngestModule,
} from "@codebase/persistence";

import { EquationsResolver } from "./equations.resolver";
import { EquationsService } from "./equations.service";
import { EquationTextModule } from "./modules/equation-text/equation-text.module";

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
    EquationTextModule,
  ],
  providers: [EquationsResolver, EquationsService],
})
export class EquationsModule {}
