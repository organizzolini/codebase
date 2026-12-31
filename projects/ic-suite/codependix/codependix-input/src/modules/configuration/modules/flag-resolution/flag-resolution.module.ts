import { Module } from "@nestjs/common";

import { FlagResolutionService } from "./flag-resolution.service";

/**
 * Provides the resolver that turns the command-line flags of one run into a run mode.
 */
@Module({
  controllers: [],
  exports: [FlagResolutionService],
  imports: [],
  providers: [FlagResolutionService],
})
export class FlagResolutionModule {}
