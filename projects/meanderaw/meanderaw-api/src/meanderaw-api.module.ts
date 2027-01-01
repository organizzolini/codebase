import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";

import {
  ApiBootstrapModule,
  GRAPHQL_SERVER_OPTIONS,
} from "@codebase/interface";
import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema, singleScanRule } from "./meanderaw-api.constants";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { EquationsModule } from "./modules/equations/equations.module";
import { MeandersQueryModule } from "./modules/meanders-query/meanders-query.module";
import { MeandersModule } from "./modules/meanders/meanders.module";

import type { ApolloDriverConfig } from "@nestjs/apollo";

/**
 * Root NestJS application module for the MeanderawApi GraphQL API.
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
      ...GRAPHQL_SERVER_OPTIONS,
      validationRules: [singleScanRule],
    }),
    MeanderawDatabaseModule,
    LoggerModule,
    AttributesModule,
    ApiBootstrapModule,
    EquationsModule,
    MeandersModule,
    MeandersQueryModule,
  ],
})
export class MeanderawApiModule {}
