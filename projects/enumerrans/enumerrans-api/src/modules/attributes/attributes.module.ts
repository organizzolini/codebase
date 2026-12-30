import { Module } from "@nestjs/common";

import {
  AnalyticalAnswersModule,
  AnalyticalIngestModule,
} from "@codebase/persistence";

import { LevelsModule } from "../levels/levels.module";
import { NumbersMapModule } from "../numbers-query/modules/numbers-map/numbers-map.module";

import { AttributesResolver } from "./attributes.resolver";
import { AttributesService } from "./attributes.service";

/**
 * Attributes module: everything a query can name, as the `attributes` query
 * answers it.
 */
@Module({
  controllers: [],
  exports: [AttributesService],
  imports: [
    LevelsModule,
    NumbersMapModule,
    AnalyticalAnswersModule,
    AnalyticalIngestModule,
  ],
  providers: [AttributesResolver, AttributesService],
})
export class AttributesModule {}
