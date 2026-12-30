import { Module } from "@nestjs/common";

import { QueryPropertiesService } from "./query-properties.service";

/**
 * Provides the finding of the grouping facet a property acts on.
 */
@Module({
  controllers: [],
  exports: [QueryPropertiesService],
  imports: [],
  providers: [QueryPropertiesService],
})
export class QueryPropertiesModule {}
