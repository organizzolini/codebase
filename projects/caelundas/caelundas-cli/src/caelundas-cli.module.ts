import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./caelundas-cli.constants";
import { DetectEventsModule } from "./modules/calendar-events/modules/detect-events/detect-events.module";
import { MetricExpressionsModule } from "./modules/calendar-events/modules/refresh-metrics/modules/metric-expressions/metric-expressions.module";
import { RefreshMetricsModule } from "./modules/calendar-events/modules/refresh-metrics/refresh-metrics.module";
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
    SkyfieldModule,
    RefreshMetricsModule,
  ],
})
export class MainModule {}
