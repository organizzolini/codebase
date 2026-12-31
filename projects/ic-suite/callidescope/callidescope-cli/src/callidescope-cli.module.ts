import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { CallidescopeCliCommand } from "./callidescope-cli.command";
import { BreadthModule } from "./modules/breadth/breadth.module";
import { CompareModule } from "./modules/compare/compare.module";
import { DepthModule } from "./modules/depth/depth.module";
import { LimitsModule } from "./modules/limits/limits.module";
import { MeasureModule } from "./modules/measure/measure.module";

/**
 * Root NestJS application module, named for the project: `CallidescopeCliModule`.
 */
@Module({
  imports: [
    DiscoveryModule,
    LoggerModule,
    BreadthModule,
    CompareModule,
    DepthModule,
    LimitsModule,
    MeasureModule,
    ConfigurationModule,
  ],
  providers: [CallidescopeCliCommand],
})
export class CallidescopeCliModule {}
