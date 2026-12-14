import { Module } from "@nestjs/common";

import { InputModule } from "../../../input/input.module";

import { FlagResolutionService } from "./flag-resolution.service";

/**
 * Provides the resolver that turns the command-line flags of one run into a run mode.
 */
@Module({
  controllers: [],
  exports: [FlagResolutionService],
  imports: [InputModule],
  providers: [FlagResolutionService],
})
export class FlagResolutionModule {}
