import { Module } from "@nestjs/common";

import { SkyfieldOptionsService } from "./skyfield-options.service";

/**
 * Skyfield options module: fills the options a caller left out with their defaults.
 */
@Module({
  controllers: [],
  exports: [SkyfieldOptionsService],
  imports: [],
  providers: [SkyfieldOptionsService],
})
export class SkyfieldOptionsModule {}
