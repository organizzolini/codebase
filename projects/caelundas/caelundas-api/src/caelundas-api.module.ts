import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";
import compression from "compression";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";
import {
  ApiBootstrapModule,
  GRAPHQL_SERVER_OPTIONS,
} from "@codebase/interface";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./caelundas-api.constants";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { EventsModule } from "./modules/events/events.module";
import { CalendarEventsModule } from "./modules/events/modules/calendar-events/calendar-events.module";
import { GroupingModule } from "./modules/events/modules/grouping/grouping.module";
import { FilteringModule } from "./modules/filtering/filtering.module";
import { HealthModule } from "./modules/health/health.module";
import { MetricsModule } from "./modules/metrics/metrics.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { SkyfieldModule } from "./modules/skyfield/skyfield.module";

import type { ApolloDriverConfig } from "@nestjs/apollo";
import type { MiddlewareConsumer, NestModule } from "@nestjs/common";

/**
 * Root NestJS application module for the CaelundasApi GraphQL API.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: "configuration/.env",
      isGlobal: true,
      validate: (config: Record<string, unknown>) =>
        environmentSchema.parse(config),
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({ ...GRAPHQL_SERVER_OPTIONS }),
    CaelundasDatabaseModule,
    CalendarEventsModule,
    ApiBootstrapModule,
    LoggerModule,
    EventsModule,
    FilteringModule,
    GroupingModule,
    HealthModule,
    MetricsModule,
    NotificationsModule,
    SkyfieldModule,
    AttributesModule,
  ],
})
export class CaelundasApiModule implements NestModule {
  /**
   * Compresses what the GraphQL endpoint answers, for a client that accepts
   * it, since a night sky is thousands of stars.
   */
  public configure(consumer: MiddlewareConsumer): void {
    consumer.apply(compression()).forRoutes("graphql");
  }
}
