import { Module } from "@nestjs/common";

import { LayoutsResolver } from "./layouts.resolver";
import { LayoutsService } from "./layouts.service";

/**
 * Layouts module: what the Layout strip draws, the timeline's column length
 * and the deprecated windows a layout read.
 */
@Module({
  controllers: [],
  exports: [LayoutsService],
  imports: [],
  providers: [LayoutsResolver, LayoutsService],
})
export class LayoutsModule {}
