// 🏷️ Types

import type { STANDARD_ERROR_KEY } from "./logger.constants";
import type { ConsoleLogger, NestApplicationOptions } from "@nestjs/common";

/** What a command line's main file gives `CommandFactory.run`. */
export type CommandFactoryOptions = Readonly<
  NestApplicationOptions & {
    /** Given a command line that commander refuses. */
    errorHandler?: (error: Error) => void;
    logger: LoggerServiceContract;
    /** Given what a command throws. */
    serviceErrorHandler: (error: Error) => void;
  }
>;

/** How a command line logs, each false by default. */
export interface CommandLoggingOptions {
  /** Whether a refused command line is logged, not left to commander. */
  readonly logsRefusals?: boolean;
  /** Whether standard output carries only what a command reports. */
  readonly logsToStandardError?: boolean;
}

/** Values beside the log line, kept as queryable fields. */
export interface LogData {
  [key: string]: unknown;
  /** How many things the operation handled. */
  count?: number;
  /** Wall-clock milliseconds the operation took. */
  durationMs?: number;
  /** Completion between 0 and 100. */
  percent?: number;
  /** How many things the operation set out to handle. */
  total?: number;
}

/** Public logger shape, for test doubles without the service. */
export interface LoggerServiceContract extends ConsoleLogger {
  /** Logs an informational message at the `info` level. */
  info(message: unknown, context?: string, data?: LogData): void;
}

/** Message split into emoji and the prose telemetry stores. */
export interface ParsedLogMessage {
  emoji: string | undefined;
  text: string;
}

/** `globalThis`, widened with the choice of standard error. */
export type StandardErrorScope = typeof globalThis & {
  [STANDARD_ERROR_KEY]?: boolean;
};
