import { LimitsModule as RunLimitsModule } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { LimitsCommand } from "./limits.command";
import { RenderLimitsModule } from "./modules/render-limits/render-limits.module";

/**
 * NestJS module that wires the `limits` command over the run's limits listing.
 */
@Module({
  controllers: [],
  exports: [LimitsCommand],
  imports: [
    ConfigurationModule,
    LoggerModule,
    RenderLimitsModule,
    RunLimitsModule,
  ],
  providers: [LimitsCommand],
})
export class LimitsModule {}
