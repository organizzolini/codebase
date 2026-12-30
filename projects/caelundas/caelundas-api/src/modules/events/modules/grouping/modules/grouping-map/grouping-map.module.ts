import { Module } from "@nestjs/common";

import { GroupingMapService } from "./grouping-map.service";

/**
 * Grouping map module: says how each grouping level is stored, for the shared query builder.
 */
@Module({
  controllers: [],
  exports: [GroupingMapService],
  imports: [],
  providers: [GroupingMapService],
})
export class GroupingMapModule {}
