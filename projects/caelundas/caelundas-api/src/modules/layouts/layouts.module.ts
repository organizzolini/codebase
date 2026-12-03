import { Module } from "@nestjs/common";

import { LayoutsResolver } from "./layouts.resolver";
import { LayoutsService } from "./layouts.service";
import { WindowsService } from "./modules/windows/windows.service";

/**
 * Layouts module: the windows, periods and timeline scale the Layout strip
 * shows, and the period of events each layout reads.
 */
@Module({
  controllers: [],
  exports: [LayoutsService],
  imports: [],
  providers: [LayoutsResolver, LayoutsService, WindowsService],
})
export class LayoutsModule {}
