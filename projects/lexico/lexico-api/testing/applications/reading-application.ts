import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { GraphQLModule } from "@nestjs/graphql";

import { GRAPHQL_SERVER_OPTIONS } from "@codebase/interface";
import {
  AdjectivalForm,
  AdjectiveInflection,
  AdverbForm,
  AdverbInflection,
  Author,
  FiniteVerbForm,
  GerundForm,
  InfinitiveForm,
  Lexeme,
  LexicoDatabaseModule,
  Line,
  NominalForm,
  NounInflection,
  ParticipleForm,
  PrepositionInflection,
  SupineForm,
  Text,
  Token,
  Translation,
  UninflectedInflection,
  VerbInflection,
  Word,
  WordForm,
} from "@codebase/lexico-db";

import { environmentSchema } from "../../src/lexico-api.constants";
import { LiteratureModule } from "../../src/modules/literature/literature.module";
import {
  type ReadingPassage,
  seedReadingPassage,
} from "../fixtures/reading-passage";
import { seedWordCandidates } from "../fixtures/word-candidates-passage";

import {
  type SeededApplication,
  startSeededApplication,
} from "./seeded-application";

import type { ApolloDriverConfig } from "@nestjs/apollo";
import type { DynamicModule } from "@nestjs/common";

/** The root the literature module is mounted under. */
@Module({})
class ReadingApplicationModule {}

/** Serves the literature module from the seeded reading passage. */
export async function startReadingApplication(): Promise<
  SeededApplication<ReadingPassage>
> {
  return startSeededApplication(
    async ({ dataSource }) => {
      const passage = await seedReadingPassage(dataSource);
      await seedWordCandidates(dataSource);
      return passage;
    },
    {
      entities: [
        Author,
        Line,
        Lexeme,
        NominalForm,
        FiniteVerbForm,
        Text,
        Token,
        Translation,
        Word,
        WordForm,
      ],
      loadModule: readingApplicationModule,
    },
  );
}

/**
 * Built on call: `ConfigModule.forRoot` validates the environment on run, before the database login is stubbed.
 */
function readingApplicationModule(): DynamicModule {
  return {
    imports: [
      ConfigModule.forRoot({
        ignoreEnvFile: true,
        isGlobal: true,
        validate: (config: Record<string, unknown>) =>
          environmentSchema.parse(config),
      }),
      GraphQLModule.forRoot<ApolloDriverConfig>({
        ...GRAPHQL_SERVER_OPTIONS,
        buildSchemaOptions: {
          orphanedTypes: [
            NominalForm,
            FiniteVerbForm,
            ParticipleForm,
            AdverbForm,
            InfinitiveForm,
            GerundForm,
            SupineForm,
            AdjectivalForm,
            NounInflection,
            VerbInflection,
            AdjectiveInflection,
            AdverbInflection,
            PrepositionInflection,
            UninflectedInflection,
          ],
        },
      }),
      LexicoDatabaseModule,
      LiteratureModule,
    ],
    module: ReadingApplicationModule,
  };
}
