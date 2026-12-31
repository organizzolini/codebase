import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";
import { PostgresqlSyncModule } from "@codebase/persistence";

import { environmentSchema } from "./caelundas-cli.constants";
import { DetectEventsModule } from "./modules/calendar-events/modules/detect-events/detect-events.module";
import { MetricExpressionsModule } from "./modules/calendar-events/modules/metric-expressions/metric-expressions.module";
import { SkyfieldModule } from "./modules/skyfield/skyfield.module";

/**
 * Root NestJS application module.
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
    DetectEventsModule,
    MetricExpressionsModule,
    PostgresqlSyncModule,
    SkyfieldModule,
  ],
})
export class MainModule {}
