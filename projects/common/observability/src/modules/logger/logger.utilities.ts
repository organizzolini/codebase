import { LoggerService } from "./logger.service";

import type {
  CommandFactoryOptions,
  CommandLoggingOptions,
} from "./logger.types";

// 🌎 Public Functions

/**
 * Builds the options a command line's main file gives `CommandFactory.run`. A
 * thrown command error fails the process, which nest-commander would exit 0 on.
 * Not a service, since a main file calls it before any container exists.
 */
export function createCommandFactoryOptions(
  options: CommandLoggingOptions = {},
): CommandFactoryOptions {
  if (options.logsToStandardError === true) LoggerService.logToStandardError();

  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  return {
    bufferLogs: true,
    ...(options.logsRefusals === true
      ? {
          errorHandler: (error: Error): void => {
            process.exitCode = 1;
            logger.error(error);
          },
        }
      : {}),
    logger,
    serviceErrorHandler: (error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };
}

// 🔏 Private Functions
