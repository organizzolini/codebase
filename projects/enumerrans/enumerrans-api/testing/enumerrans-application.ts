import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { GraphQLModule } from "@nestjs/graphql";
import { z } from "zod";

import {
  ENUMERRANS_DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
  EnumerransDatabaseModule,
} from "@codebase/enumerrans-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { environmentSchema } from "../src/enumerrans-api.constants";
import { CatalogModule } from "../src/modules/catalog/catalog.module";
import { LevelsModule } from "../src/modules/levels/levels.module";
import { NumberModule } from "../src/modules/number/number.module";
import { NumbersModule } from "../src/modules/numbers/numbers.module";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { INestApplication, ModuleMetadata } from "@nestjs/common";
import type { Server } from "node:http";

/** The DuckLake table, as the migration's ingest job names it. */
const ANALYTICAL_TABLES = ["numbers"];

/** Starting Postgres and ingesting the numbers takes longer than a test. */
export const DATABASE_TIMEOUT_MILLISECONDS = 240_000;

/** The largest number ingested; 300 holds the pair 220 and 284. */
export const INGESTED_MAXIMUM = 300;

/** The command line project, run as a separate process, never imported. */
const CLI_ROOT = fileURLToPath(
  new URL("../../enumerrans-cli/", import.meta.url),
);

const errorSchema = z.object({
  extensions: z.object({ code: z.string() }).optional(),
  message: z.string(),
});

const responseSchema = z.object({
  data: z.unknown().optional(),
  errors: z.array(errorSchema).optional(),
});

/** The API served over HTTP from a database the real ingest filled. */
export interface EnumerransApplication {
  readonly database: DatabaseTestingModule;

  /** The first error a request returns. Throws when it returns none. */
  readonly fail: (
    document: string,
    variables?: Record<string, unknown>,
  ) => Promise<GraphqlError>;

  /** The data a request returns, parsed by `schema`. Throws on any error. */
  readonly query: <Data>(
    schema: z.ZodType<Data>,
    document: string,
    variables?: Record<string, unknown>,
  ) => Promise<Data>;
  readonly stop: () => Promise<void>;
}

/** An error a response carries, with its code. */
export type GraphqlError = z.infer<typeof errorSchema>;

/**
 * Runs the real `ingest` as its own process, with the database's environment,
 * from inside the workspace so the swc hook resolves.
 */
export async function ingest(
  environment: Readonly<Record<string, string>>,
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    execFile(
      process.execPath,
      [
        "--import",
        "@swc-node/register/esm-register",
        "src/enumerrans-cli.main.ts",
        "ingest",
        "--max",
        String(INGESTED_MAXIMUM),
      ],
      {
        cwd: CLI_ROOT,
        env: {
          ...process.env,
          ...environment,
          SWC_NODE_PROJECT: "configuration/tsconfig.json",
        },
      },
      (error) => {
        if (error === null) {
          resolve();
        } else {
          reject(
            new Error(`The ingest failed: ${error.message}`, { cause: error }),
          );
        }
      },
    );
  });
}

/** Starts the API on the database `startNumbersDatabase` fills. */
export async function startEnumerransApplication(): Promise<EnumerransApplication> {
  const database = await startNumbersDatabase([
    GraphQLModule.forRoot<ApolloDriverConfig>({
      autoSchemaFile: true,
      driver: ApolloDriver,
      playground: false,
    }),
    CatalogModule,
    LevelsModule,
    NumberModule,
    NumbersModule,
  ]);

  try {
    const application =
      database.module.createNestApplication<INestApplication<Server>>();

    await application.listen(0, "127.0.0.1");
    const endpoint = `${await application.getUrl()}/graphql`;

    return {
      database,
      fail: async (document, variables) => {
        const { errors } = await post(endpoint, document, variables);
        const [error] = errors ?? [];

        if (error === undefined) {
          throw new Error(`Expected an error from ${document}`);
        }

        return error;
      },
      query: async (schema, document, variables) => {
        const { data, errors } = await post(endpoint, document, variables);

        if (errors !== undefined) {
          throw new Error(errors.map(({ message }) => message).join("; "));
        }

        return schema.parse(data);
      },
      stop: async (): Promise<void> => {
        await application.close();
        await database.close();
      },
    };
  } catch (error) {
    await database.close();
    throw error;
  }
}

/**
 * A database the real ingest filled, and its DuckLake table the real
 * analytical ingest filled from it.
 */
export async function startNumbersDatabase(
  imports: NonNullable<ModuleMetadata["imports"]>,
): Promise<DatabaseTestingModule> {
  const database = await startDatabaseTestingModule({
    analytical: true,
    database: EnumerransDatabaseModule,
    entities: [...ENUMERRANS_DATABASE_ENTITIES],
    extensions: ["roaringbitmap"],
    imports,
    migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
    project: "enumerrans",
    validate: (config) => environmentSchema.parse(config),
  });

  try {
    await ingest(database.container.environment);
    await ingestAnalyticalData(database);

    return database;
  } catch (error) {
    await database.close();
    throw error;
  }
}

/**
 * Runs the ingest pg_cron runs. A backend that ingested before can lose the
 * commit to a conflict, which a second try reads afresh.
 */
async function ingestAnalyticalData(
  database: DatabaseTestingModule,
): Promise<void> {
  const run = async (): Promise<void> => {
    await database.dataSource.query(
      "call enumerrans_analytical.ingest_analytical_data('enumerrans', $1::text[])",
      [ANALYTICAL_TABLES],
    );
  };

  try {
    await run();
  } catch (error) {
    if (!String(error).includes("Transaction conflict")) {
      throw error;
    }

    await run();
  }
}

/** Posts a document and returns the response's data and errors. */
async function post(
  endpoint: string,
  document: string,
  variables?: Record<string, unknown>,
): Promise<z.infer<typeof responseSchema>> {
  const response = await fetch(endpoint, {
    body: JSON.stringify({ query: document, variables }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });

  return responseSchema.parse(await response.json());
}
