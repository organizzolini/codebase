import { Module } from "@nestjs/common";

import { GroupingPeriodsModule } from "../../../events/modules/grouping/modules/grouping-periods/grouping-periods.module";

import { GroupingExtrasService } from "./grouping-extras.service";

/**
 * Grouping extras module: counts the column values and covered days a closed group shows.
 */
@Module({
  controllers: [],
  exports: [GroupingExtrasService],
  imports: [GroupingPeriodsModule],
  providers: [GroupingExtrasService],
})
export class GroupingExtrasModule {}
