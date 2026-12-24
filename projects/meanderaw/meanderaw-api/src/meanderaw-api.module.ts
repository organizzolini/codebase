import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";
import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema, singleScanRule } from "./meanderaw-api.constants";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { CharacteristicsModule } from "./modules/characteristics/characteristics.module";
import { CorsModule } from "./modules/cors/cors.module";
import { MeanderGroupsModule } from "./modules/meander-groups/meander-groups.module";
import { MeandersQueryModule } from "./modules/meanders-query/meanders-query.module";
import { MeandersModule } from "./modules/meanders/meanders.module";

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
      autoSchemaFile: true,
      driver: ApolloDriver,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      sortSchema: true,
      validationRules: [singleScanRule],
    }),
    MeanderawDatabaseModule,
    LoggerModule,
    AttributesModule,
    CharacteristicsModule,
    CorsModule,
    MeandersModule,
    MeandersQueryModule,
    MeanderGroupsModule,
  ],
})
export class MeanderawApiModule {}
