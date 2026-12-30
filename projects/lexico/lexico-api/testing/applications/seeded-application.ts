import { NestFactory } from "@nestjs/core";

import { Author, Line, Text } from "@codebase/lexico-db";

import { startLexicoDatabaseTestingModule } from "../database";

import { type GraphqlClient, serveGraphql } from "./graphql-client";

import type {
  DatabaseTestingModule,
  DatabaseTestingModuleOptions,
} from "@codebase/persistence/testing";
import type {
  INestApplication,
  ModuleMetadata,
  NestApplicationOptions,
} from "@nestjs/common";
import type { Server } from "node:http";

const QUIET_APPLICATION_OPTIONS: Readonly<NestApplicationOptions> = {
  logger: false,
};

/** An API served over HTTP from a freshly seeded database. */
export interface SeededApplication<Seeded = void> extends GraphqlClient {
  readonly database: DatabaseTestingModule;
  readonly seeded: Seeded;
  readonly server: INestApplication<Server>;
  readonly stop: () => Promise<void>;
}

/** The root module an application is created from. */
type RootModule = NonNullable<ModuleMetadata["imports"]>[number];

/**
 * Seeds a fresh database and serves an API from it, the whole Lexico API
 * unless told otherwise. Stops the database if either fails.
 */
export async function startSeededApplication<Seeded>(
  seed: (database: DatabaseTestingModule) => Promise<Seeded>,
  options: {
    readonly entities?: DatabaseTestingModuleOptions["entities"];
    readonly loadModule?: () => Promise<RootModule> | RootModule;
  } = {},
): Promise<SeededApplication<Seeded>> {
  const { entities = [Author, Line, Text], loadModule = loadLexicoApiModule } =
    options;
  const database = await startLexicoDatabaseTestingModule(entities);
  try {
    const seeded = await seed(database);
    const server = await NestFactory.create<INestApplication<Server>>(
      await loadModule(),
      QUIET_APPLICATION_OPTIONS,
    );
    const client = await serveGraphql(server);

    return {
      ...client,
      database,
      seeded,
      server,
      stop: async (): Promise<void> => {
        await server.close();
        await database.close();
      },
    };
  } catch (error) {
    // 🧹 A failed seed or boot would otherwise leave the container running.
    await database.close();
    throw error;
  }
}

/**
 * Imported on call: ConfigModule reads the environment when the module is
 * imported, which must wait until the database's login is stubbed.
 */
async function loadLexicoApiModule(): Promise<RootModule> {
  const { LexicoApiModule } = await import("../../src/lexico-api.module");
  return LexicoApiModule;
}
