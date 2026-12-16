import { Module } from "@nestjs/common";

import { SkyfieldProjectionModule } from "../skyfield-projection/skyfield-projection.module";

import { SkyfieldViewService } from "./skyfield-view.service";

/**
 * Skyfield view module: frames the sky: how it is projected for the window, how fast it turns, and how the SVG fits the window or the zoomed-out tuning view.
 */
@Module({
  controllers: [],
  exports: [SkyfieldViewService],
  imports: [SkyfieldProjectionModule],
  providers: [SkyfieldViewService],
})
export class SkyfieldViewModule {}
