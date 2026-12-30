import { Test } from "@nestjs/testing";
import { CommandRunnerModule, CommandRunnerService } from "nest-commander";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import { SEMPIENTOR_MODEL } from "@codebase/sempientor-core";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { captureStandardOutput } from "@codebase/testing";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Type } from "@nestjs/common";

/** Starting Postgres and running the migrations takes longer than a test. */
export const SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** What one command run printed and what its service error handler received. */
export interface CommandResult {
  /** What nest-commander handed its service error handler, which `main` turns into exit code 1. */
  readonly failures: readonly Error[];

  /** Everything the command wrote to standard output. */
  readonly output: string;
}

/** A throwaway database and the application module reading it. */
export interface SempientorCli {
  /** The application module, imported after the environment is set. */
  readonly applicationModule: Type<unknown>;

  readonly database: DatabaseTestingModule;
}

/**
 * Runs a command through the real application module and runner, capturing its
 * output; the model, if given, replaces the one bound to OpenRouter.
 */
export async function runCommand(
  applicationModule: Type<unknown>,
  argumentsList: readonly string[],
  model?: object,
): Promise<CommandResult> {
  const failures: Error[] = [];
  const builder = Test.createTestingModule({
    imports: [
      CommandRunnerModule.forModule(applicationModule, {
        abortOnError: false,
        errorHandler: (error: Error) => {
          failures.push(error);
        },
        serviceErrorHandler: (error: Error) => {
          failures.push(error);
        },
      }),
    ],
  });
  const compiled = await (
    model === undefined
      ? builder
      : builder.overrideProvider(SEMPIENTOR_MODEL).useValue(model)
  ).compile();
  const application = await compiled.init();

  try {
    const output = await captureStandardOutput(async () =>
      application
        .get(CommandRunnerService)
        .run(["node", "sempientor-cli", ...argumentsList]),
    );

    return { failures, output };
  } finally {
    await application.close();
  }
}

/** Starts a throwaway Postgres, then imports the application module that reads its environment. */
export async function startSempientorCli(): Promise<SempientorCli> {
  const database = await startDatabaseTestingModule({
    database: SempientorDatabaseModule,
    entities: [...SEMPIENTOR_DATABASE_ENTITIES],
    extensions: ["vector"],
    migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
    project: "sempientor",
  });
  const { SempientorCliModule } = await import("../src/sempientor-cli.module");

  return { applicationModule: SempientorCliModule, database };
}
