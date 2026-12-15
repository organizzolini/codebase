import { LimitsModule as RunLimitsModule } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { LimitsCommand } from "./limits.command";
import { RenderLimitsService } from "./render-limits.service";

/**
 * NestJS module that wires the `limits` command over the run's limits listing.
 */
@Module({
  controllers: [],
  exports: [LimitsCommand],
  imports: [ConfigurationModule, LoggerModule, RunLimitsModule],
  providers: [LimitsCommand, RenderLimitsService],
})
export class LimitsModule {}
