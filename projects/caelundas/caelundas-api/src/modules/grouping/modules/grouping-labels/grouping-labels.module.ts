import { Module } from "@nestjs/common";

import { GroupingLabelsService } from "./grouping-labels.service";

/**
 * Grouping labels module: writes the headings of the groups of derived fields.
 */
@Module({
  controllers: [],
  exports: [GroupingLabelsService],
  imports: [],
  providers: [GroupingLabelsService],
})
export class GroupingLabelsModule {}
