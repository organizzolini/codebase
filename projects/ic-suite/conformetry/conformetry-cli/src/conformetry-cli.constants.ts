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
    errorHandler: (error: Error) => {
      process.exitCode = 1;
      logger.error(error);
    },
    logger,
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };
};

/** Indent width for `--json` output, shared so every listing parses alike. */
export const JSON_INDENT = 2;

/** The `--config` flag's name, as refusals print it. */
export const CONFIGURATION_FLAG_SURFACE = "the --config flag";

/** Refuses an unknown template name, so `validate` cannot pass vacuously. */
export const unknownTemplateError = (args: {
  availableTemplateNames: readonly string[];
  templateName: string;
}): Error =>
  new Error(
    `Unknown template "${args.templateName}". Available: ${args.availableTemplateNames.join(", ")}`,
  );

/** Rejects the retired `--generator` flag, which commander would accept silently. */
export const removedGeneratorOptionError = (): Error =>
  new Error(
    "--generator was removed. Pass --template instead: it is the word the configuration, the templates command, and the conformance report already use.",
  );

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({});
