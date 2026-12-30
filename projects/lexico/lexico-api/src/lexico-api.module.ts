import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";

import {
  ApiBootstrapModule,
  GRAPHQL_SERVER_OPTIONS,
} from "@codebase/interface";
import { LexicoDatabaseModule } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./lexico-api.constants";
import { DictionaryModule } from "./modules/dictionary/dictionary.module";
import { HealthModule } from "./modules/health/health.module";
import { ORPHANED_GRAPHQL_TYPES } from "./modules/lexemes/lexemes.constants";
import { LexemesModule } from "./modules/lexemes/lexemes.module";
import { LiteratureModule } from "./modules/literature/literature.module";
import { WordsModule } from "./modules/words/words.module";

import type { ApolloDriverConfig } from "@nestjs/apollo";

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
      ...GRAPHQL_SERVER_OPTIONS,
      buildSchemaOptions: {
        orphanedTypes: [...ORPHANED_GRAPHQL_TYPES],
      },
    }),
    ApiBootstrapModule,
    DictionaryModule,
    LexicoDatabaseModule,
    LoggerModule,
    HealthModule,
    LexemesModule,
    LiteratureModule,
    WordsModule,
  ],
})
export class LexicoApiModule {}
