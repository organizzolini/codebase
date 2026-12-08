import { affirmancyEnvironmentSchema } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import type { CommandFactory } from "nest-commander";

// 🔐 Private Constants

const logger = (() => {
  const instance = new LoggerService();
  instance.setContext("CommandFactory");

  return instance;
})();

// 🔑 Public Constants

/** Options passed to `CommandFactory.run` when bootstrapping the CLI. */
export const COMMAND_FACTORY_OPTIONS: Readonly<
  Extract<Parameters<typeof CommandFactory.run>[1], { bufferLogs?: boolean }>
> = {
  bufferLogs: true,
  logger,
  serviceErrorHandler: (error: Error) => {
    process.exitCode = 1;
    logger.error("💥 Failed running command", error.stack, {
      message: error.message,
    });
  },
};

/** Start-up validation: database, SearxNG, and optional OpenRouter settings. */
export const environmentSchema = affirmancyEnvironmentSchema.partial({
  OPENROUTER_API_KEY: true,
  OPENROUTER_MODEL: true,
});

/** Starts the variable that stands in for a flag: `--limit` is `AFFIRMANCY_LIMIT`. */
export const INPUT_VARIABLE_PREFIX = "AFFIRMANCY_";

/** Each command's flags, by long name. */
export const COMMAND_FLAGS = {
  "generate-affirmations": ["grammar", "subject", "type"],
  seed: [],
  thread: ["format", "messages"],
  threads: ["kind", "limit", "subject"],
} as const;
