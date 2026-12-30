import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";

import { EnumerransDatabaseModule } from "@codebase/enumerrans-db";
import {
  ApiBootstrapModule,
  GRAPHQL_SERVER_OPTIONS,
} from "@codebase/interface";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./enumerrans-api.constants";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { NumberModule } from "./modules/number/number.module";
import { NumbersQueryModule } from "./modules/numbers-query/numbers-query.module";
import { NumbersModule } from "./modules/numbers/numbers.module";
import { RequestsModule } from "./modules/requests/requests.module";

import type { ApolloDriverConfig } from "@nestjs/apollo";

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
    GraphQLModule.forRoot<ApolloDriverConfig>({ ...GRAPHQL_SERVER_OPTIONS }),
    EnumerransDatabaseModule,
    AttributesModule,
    ApiBootstrapModule,
    LoggerModule,
    NumberModule,
    NumbersModule,
    NumbersQueryModule,
    RequestsModule,
  ],
})
export class EnumerransApiModule {}
