import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";
import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";

import { LexicoDatabaseModule } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema, GRAPHQL_SCHEMA_FILE } from "./lexico-api.constants";
import { CorsModule } from "./modules/cors/cors.module";
import { HealthModule } from "./modules/health/health.module";
import { ORPHANED_GRAPHQL_TYPES } from "./modules/lexemes/lexemes.constants";
import { LexemesModule } from "./modules/lexemes/lexemes.module";
import { LiteratureModule } from "./modules/literature/literature.module";
import { SearchModule } from "./modules/search/search.module";
import { WordsModule } from "./modules/words/words.module";

/**
 * Root NestJS application module for the LexicoApi GraphQL API.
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
      autoSchemaFile: GRAPHQL_SCHEMA_FILE,
      buildSchemaOptions: {
        orphanedTypes: [...ORPHANED_GRAPHQL_TYPES],
      },
      driver: ApolloDriver,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      sortSchema: true,
    }),
    CorsModule,
    LexicoDatabaseModule,
    LoggerModule,
    HealthModule,
    LexemesModule,
    LiteratureModule,
    SearchModule,
    WordsModule,
  ],
})
export class LexicoApiModule {}
