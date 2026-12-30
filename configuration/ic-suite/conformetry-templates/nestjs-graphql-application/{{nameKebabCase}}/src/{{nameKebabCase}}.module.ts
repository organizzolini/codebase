import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";

import { ApiBootstrapModule, GRAPHQL_SERVER_OPTIONS } from "@codebase/interface";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./{{nameKebabCase}}.constants";

import type { ApolloDriverConfig } from "@nestjs/apollo";

/**
 * Root NestJS application module for the {{namePascalCase}} GraphQL API.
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
    ApiBootstrapModule,
    LoggerModule,
  ],
})
export class {{namePascalCase}}Module {}
