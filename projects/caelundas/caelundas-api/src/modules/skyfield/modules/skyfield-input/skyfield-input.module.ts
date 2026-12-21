import { Module } from "@nestjs/common";

import { SkyfieldColorsModule } from "../skyfield-colors/skyfield-colors.module";

import { SkyfieldInputService } from "./skyfield-input.service";

/**
 * Skyfield input module: reads what a query asks for: checks it, fills what it left out, and snaps it to the input a sky is really drawn from.
 */
@Module({
  controllers: [],
  exports: [SkyfieldInputService],
  imports: [SkyfieldColorsModule],
  providers: [SkyfieldInputService],
})
export class SkyfieldInputModule {}
