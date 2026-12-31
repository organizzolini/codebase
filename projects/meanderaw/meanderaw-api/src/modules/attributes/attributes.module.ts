import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import {
  AnalyticalAnswersModule,
  AnalyticalIngestModule,
} from "@codebase/persistence";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

/**
 * Serves the `attributes` query from the attributes and links
 * `MeanderawDatabaseModule` opens.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [
    MeanderawDatabaseModule,
    AnalyticalAnswersModule,
    AnalyticalIngestModule,
  ],
  providers: [AttributesResolver, AttributesService],
})
export class AttributesModule {}
