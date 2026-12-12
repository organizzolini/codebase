import { CommandFactory, CommandRunnerService } from "nest-commander";

import { captureStandardOutput } from "./standard-output";

import type { Type } from "@nestjs/common";

/** What one command run printed and what its service error handler received. */
export interface CommandResult {
  /** What nest-commander handed its service error handler, which `main` turns into exit code 1. */
  readonly failures: readonly Error[];

  /** Everything the command wrote to standard output. */
  readonly output: string;
}

/** Runs a command through the real application module and runner, capturing its output. */
export async function runCommand(
  applicationModule: Type<unknown>,
  argumentsList: readonly string[],
): Promise<CommandResult> {
  const failures: Error[] = [];
  const options: Readonly<
    Extract<
      Parameters<typeof CommandFactory.createWithoutRunning>[1],
      { bufferLogs?: boolean }
    >
  > = {
    abortOnError: false,
    logger: false,
    serviceErrorHandler: (error: Error) => {
      failures.push(error);
    },
  };
  const application = await CommandFactory.createWithoutRunning(
    applicationModule,
    options,
  );

  try {
    const output = await captureStandardOutput(async () =>
      application
        .get(CommandRunnerService)
        .run(["node", "affirmancy-cli", ...argumentsList]),
    );

    return { failures, output };
  } finally {
    await application.close();
  }
}

/** The thread ids a `threads` table printed, in the order printed. */
export function threadIdsIn(listing: string): string[] {
  return listing
    .split("\n")
    .slice(1)
    .flatMap((line) => line.split(/\s+/u).slice(0, 1))
    .filter((cell) => cell !== "");
}
