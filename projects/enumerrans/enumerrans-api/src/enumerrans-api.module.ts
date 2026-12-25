import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";
import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";

import { EnumerransDatabaseModule } from "@codebase/enumerrans-db";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./enumerrans-api.constants";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { CorsModule } from "./modules/cors/cors.module";
import { LevelsModule } from "./modules/levels/levels.module";
import { NumberModule } from "./modules/number/number.module";
import { NumbersQueryModule } from "./modules/numbers-query/numbers-query.module";
import { NumbersModule } from "./modules/numbers/numbers.module";
import { RequestsModule } from "./modules/requests/requests.module";

/**
 * Root NestJS application module for the EnumerransApi GraphQL API.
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
    }),
    EnumerransDatabaseModule,
    AttributesModule,
    CorsModule,
    LevelsModule,
    LoggerModule,
    NumberModule,
    NumbersModule,
    NumbersQueryModule,
    RequestsModule,
  ],
})
export class EnumerransApiModule {}
