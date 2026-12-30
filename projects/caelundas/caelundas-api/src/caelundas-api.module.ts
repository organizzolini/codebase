import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";
import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";
import compression from "compression";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";
import { CorsModule } from "@codebase/interface";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./caelundas-api.constants";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { EventsModule } from "./modules/events/events.module";
import { CalendarEventsModule } from "./modules/events/modules/calendar-events/calendar-events.module";
import { GroupingModule } from "./modules/events/modules/grouping/grouping.module";
import { FilteringModule } from "./modules/filtering/filtering.module";
import { HealthModule } from "./modules/health/health.module";
import { MetricsModule } from "./modules/metrics/metrics.module";
import { SkyfieldModule } from "./modules/skyfield/skyfield.module";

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
    GraphQLModule.forRoot<ApolloDriverConfig>({
      // The site sends the reads it starts together as one request.
      allowBatchedHttpRequests: true,
      autoSchemaFile: true,
      driver: ApolloDriver,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      sortSchema: true,
    }),
    CaelundasDatabaseModule,
    CalendarEventsModule,
    CorsModule,
    LoggerModule,
    EventsModule,
    FilteringModule,
    GroupingModule,
    HealthModule,
    MetricsModule,
    SkyfieldModule,
    AttributesModule,
  ],
})
export class CaelundasApiModule implements NestModule {
  /**
   * Compresses what the GraphQL endpoint answers, for a client that accepts
   * it, since a night sky is a large SVG.
   */
  public configure(consumer: MiddlewareConsumer): void {
    consumer.apply(compression()).forRoutes("graphql");
  }
}
