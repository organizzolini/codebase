import type { LoggerService } from "@nestjs/common";

// 🏷️ Types

/** The part of `CommandFactory` a main file calls. */
export interface CommandFactoryStandIn {
  run: (root: RootModule, options: CommandMainOptions) => Promise<void>;
}

/** The main file to check, and what it runs. */
export interface CommandMain {
  /** The `CommandFactory` of nest-commander, which the checks stand in for. */
  readonly commandFactory: CommandFactoryStandIn;
  /** Imports the main file, which runs it. */
  readonly importMain: () => Promise<unknown>;
  /** Whether it logs to standard error, keeping its output for results. */
  readonly logsToStandardError?: boolean;
  /** The name of the root module it runs. */
  readonly rootModuleName: string;
}

/** The logger a main file gives the command factory. */
export interface CommandMainLogger extends LoggerService {
  error: (message: unknown, ...details: unknown[]) => void;
}

/** The options a main file gives the command factory. */
export interface CommandMainOptions {
  bufferLogs: boolean;
  logger: CommandMainLogger;
  serviceErrorHandler: (error: Error) => Promise<void> | void;
}

/** The class of the module a command line runs. */
export type RootModule = new (...arguments_: never[]) => object;
