import { Module } from "@nestjs/common";

import { GroupingExtrasService } from "./grouping-extras.service";

/**
 * Grouping extras module: counts the column values and covered days a closed group shows.
 */
@Module({
  controllers: [],
  exports: [GroupingExtrasService],
  imports: [],
  providers: [GroupingExtrasService],
})
export class GroupingExtrasModule {}
