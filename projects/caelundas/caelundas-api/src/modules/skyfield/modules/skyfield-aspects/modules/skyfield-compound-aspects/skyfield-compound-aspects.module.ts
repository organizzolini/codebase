import { Module } from "@nestjs/common";

import { SkyfieldCompoundAspectsService } from "./skyfield-compound-aspects.service";

/**
 * Skyfield compound aspects module: detects multi-body aspect patterns on the skyfield.
 */
@Module({
  controllers: [],
  exports: [SkyfieldCompoundAspectsService],
  imports: [],
  providers: [SkyfieldCompoundAspectsService],
})
export class SkyfieldCompoundAspectsModule {}
