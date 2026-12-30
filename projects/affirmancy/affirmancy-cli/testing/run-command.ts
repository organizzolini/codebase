import { CommandFactory, CommandRunnerService } from "nest-commander";

import { AFFIRMANCY_DATABASE_MIGRATIONS } from "@codebase/affirmancy-db";
import { startPostgresContainer } from "@codebase/persistence/testing";
import { captureStandardOutput } from "@codebase/testing";

import type { INestApplicationContext, Type } from "@nestjs/common";

/** Starting Postgres and running the migrations takes longer than a test. */
export const STARTUP_TIMEOUT_MILLISECONDS = 120_000;

/** The application module over a throwaway database. */
export interface AffirmancyCli {
  /** The application module, imported after the environment is set. */
  readonly applicationModule: Type<unknown>;

  /** Stops the database and restores the environment. */
  readonly stop: () => Promise<void>;
}

/** What one command run printed and what its service error handler received. */
export interface CommandResult {
  /** What nest-commander handed its service error handler, which `main` turns into exit code 1. */
  readonly failures: readonly Error[];

  /** Everything the command wrote to standard output. */
  readonly output: string;
}

/**
 * Runs a command through the real application module and runner, capturing its
 * output; `prepare` can replace what a service does first.
 */
export async function runCommand(
  applicationModule: Type<unknown>,
  argumentsList: readonly string[],
  prepare: (application: INestApplicationContext) => void = () => {},
): Promise<CommandResult> {
  const failures: Error[] = [];
  const output = await withApplication(
    applicationModule,
    async (application) => {
      prepare(application);

      return captureStandardOutput(async () =>
        application
          .get(CommandRunnerService)
          .run(["node", "affirmancy-cli", ...argumentsList]),
      );
    },
    (error) => {
      failures.push(error);
    },
  );

  return { failures, output };
}

/** Starts a throwaway Postgres, points the environment at it, then imports the application module. */
export async function startAffirmancyCli(): Promise<AffirmancyCli> {
  const previousEnvironment = { ...process.env };
  const container = await startPostgresContainer({
    migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
    project: "affirmancy",
  });

  Object.assign(process.env, container.environment);

  const { AffirmancyCliModule } = await import("../src/affirmancy-cli.module");

  return {
    applicationModule: AffirmancyCliModule,
    stop: async () => {
      for (const key of Object.keys(process.env)) {
        if (!(key in previousEnvironment)) {
          Reflect.deleteProperty(process.env, key);
        }
      }

      Object.assign(process.env, previousEnvironment);
      await container.stop();
    },
  };
}

/** The thread ids a `threads` table printed, in the order printed. */
export function threadIdsIn(listing: string): string[] {
  return listing
    .split("\n")
    .slice(1)
    .flatMap((line) => line.split(/\s+/u).slice(0, 1))
    .filter((cell) => cell !== "");
}

/** Boots the application quietly, hands it to `use`, and closes it. */
export async function withApplication<Result>(
  applicationModule: Type<unknown>,
  use: (application: INestApplicationContext) => Promise<Result>,
  serviceErrorHandler?: (error: Error) => void,
): Promise<Result> {
  const options: Readonly<
    Extract<
      Parameters<typeof CommandFactory.createWithoutRunning>[1],
      { bufferLogs?: boolean }
    >
  > = {
    abortOnError: false,
    logger: false,
    ...(serviceErrorHandler === undefined ? {} : { serviceErrorHandler }),
  };
  const application = await CommandFactory.createWithoutRunning(
    applicationModule,
    options,
  );

  try {
    return await use(application);
  } finally {
    await application.close();
  }
}
