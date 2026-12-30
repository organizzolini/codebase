import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { CallidescopeCliCommand } from "./callidescope-cli.command";
import { environmentSchema } from "./callidescope-cli.constants";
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
    ConfigModule.forRoot({
      envFilePath: "configuration/.env",
      isGlobal: true,
      validate: (config: Record<string, unknown>) =>
        environmentSchema.parse(config),
    }),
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
