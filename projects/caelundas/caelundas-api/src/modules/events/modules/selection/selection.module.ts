import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../attributes/attributes.module";

import { SelectionService } from "./selection.service";

/**
 * Selection module: checks the columns and attributes a query selects, reads the
 * isSelectable flag, and leaves the rest out of each event.
 */
@Module({
  controllers: [],
  exports: [SelectionService],
  imports: [AttributesModule],
  providers: [SelectionService],
})
export class SelectionModule {}
