import { DiscoveryModule as CodometerDiscoveryModule } from "@codometer/core";
import { ConfigurationModule } from "@codometer/input";
import { JsonModule, MarkdownModule } from "@codometer/output";
import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { CompareModule } from "./modules/compare/compare.module";
import { ConfigurationModule as CodometerCliConfigurationModule } from "./modules/configuration/configuration.module";
import { MeasureModule } from "./modules/measure/measure.module";

/**
 * Root NestJS application module, named for the project: `CodometerCliModule`.
 */
@Module({
  imports: [
    DiscoveryModule,
    LoggerModule,
    CodometerCliConfigurationModule,
    CompareModule,
    MeasureModule,
    CodometerDiscoveryModule,
    ConfigurationModule,
    JsonModule,
    MarkdownModule,
  ],
})
export class CodometerCliModule {}
