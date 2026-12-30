import { GraphQLModule } from "@nestjs/graphql";

import { GRAPHQL_SERVER_OPTIONS } from "@codebase/interface";
import {
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
} from "@codebase/lexico-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { environmentSchema } from "../../src/lexico-api.constants";
import { ORPHANED_GRAPHQL_TYPES } from "../../src/modules/lexemes/lexemes.constants";
import { ingestAnalytical } from "../database";

import { type GraphqlClient, serveGraphql } from "./graphql-client";

import type { RepositoryOf } from "../word-lookups";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { ApolloDriverConfig } from "@nestjs/apollo";
import type { INestApplication, ModuleMetadata } from "@nestjs/common";
import type { Server } from "node:http";

/** A lexico GraphQL API served over HTTP from a migrated test database. */
export interface LexicoGraphqlApplication extends GraphqlClient {
  /** Copies what is seeded to the analytical tables. */
  readonly ingest: () => Promise<void>;
  readonly repository: RepositoryOf;
  readonly stop: () => Promise<void>;
}

/**
 * Serves feature modules as the API does, against a fresh Postgres container on an ephemeral port, with the schema built in memory.
 */
export async function startLexicoGraphqlApplication(
  modules: NonNullable<ModuleMetadata["imports"]>,
): Promise<LexicoGraphqlApplication> {
  const database = await startDatabaseTestingModule({
    database: LexicoDatabaseModule,
    entities: [],
    imports: [
      GraphQLModule.forRoot<ApolloDriverConfig>({
        ...GRAPHQL_SERVER_OPTIONS,
        buildSchemaOptions: { orphanedTypes: [...ORPHANED_GRAPHQL_TYPES] },
      }),
      ...modules,
    ],
    migrations: [...LEXICO_DATABASE_MIGRATIONS],
    project: "lexico",
    validate: (config) => environmentSchema.parse(config),
  });

  try {
    return await serve(database);
  } catch (error) {
    await database.close();
    throw error;
  }
}

/** Serves the API, closing the application before the database. */
async function serve(
  database: DatabaseTestingModule,
): Promise<LexicoGraphqlApplication> {
  const application =
    database.module.createNestApplication<INestApplication<Server>>();
  const client = await serveGraphql(application);

  return {
    ...client,
    ingest: async (): Promise<void> => ingestAnalytical(database),
    repository: database.repository,
    stop: async (): Promise<void> => {
      await application.close();
      await database.close();
    },
  };
}
