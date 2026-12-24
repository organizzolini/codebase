import { Module } from "@nestjs/common";

import { SkyfieldLinesService } from "./skyfield-lines.service";

/**
 * Skyfield lines module: traces the constellation figures and borders as points across the sky.
 */
@Module({
  controllers: [],
  exports: [SkyfieldLinesService],
  imports: [],
  providers: [SkyfieldLinesService],
})
export class SkyfieldLinesModule {}
