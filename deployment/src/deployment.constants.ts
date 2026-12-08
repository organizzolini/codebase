import { z } from "zod";

import { LoggerService } from "@codebase/observability";

import type { CommandFactory } from "nest-commander";

// 🔐 Private Constants

// 🔑 Public Constants

/** Builds the options for `CommandFactory.run`, creating the logger when called. */
export const createCommandFactoryOptions = (): Readonly<
  Extract<Parameters<typeof CommandFactory.run>[1], { bufferLogs?: boolean }>
> => {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  return {
    bufferLogs: true,
    logger,
    // nest-commander's default `serviceErrorHandler` only writes the error to
    // stderr, leaving the process to exit `0` on a thrown command error. Set
    // a non-zero exit code explicitly so CI and the pre-commit hook can fail.
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };
};

/** Input variables read by deployment commands; each is optional. */
export const environmentSchema = z.object({
  DRY_RUN: z.string().optional(),
  GITHUB_ENV: z.string().optional(),
  GITHUB_OUTPUT: z.string().optional(),
  GITHUB_PACKAGES_REGISTRY: z.string().optional(),
  GITHUB_PACKAGES_TOKEN: z.string().optional(),
  GITHUB_REPOSITORY: z.string().optional(),
  GITHUB_REPOSITORY_OWNER: z.string().optional(),
  GITHUB_TOKEN: z.string().optional(),
  NPM_REGISTRY: z.string().optional(),
  NPM_TOKEN: z.string().optional(),
  NX_BASE: z.string().optional(),
  NX_HEAD: z.string().optional(),
  PUSH_RETRY_DELAY: z
    .string()
    .regex(
      /^(?:\d+(?:\.\d+)?)?$/v,
      "PUSH_RETRY_DELAY must be a number of seconds",
    )
    .optional(),
  RUNNER_TEMP: z.string().optional(),
});
