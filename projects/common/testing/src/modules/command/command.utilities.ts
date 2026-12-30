import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import {
  DEFAULT_COMMAND_TIMEOUT_MS,
  FINAL_LINE_BREAK_PATTERN,
  INHERITED_ENVIRONMENT_KEYS,
  NODE_WARNING_PATTERN,
  NX_SUMMARY_PATTERN,
  NX_TASK_HEADING_PATTERN,
} from "./command.constants";

import type { Command } from "./command.types";

// 🌎 Public Functions

/**
 * Describes one child process: chain `inDirectory`, `withEnvironment` and
 * `withTimeout`, then `run` it. It never throws on a failing command.
 */
export function createCommand(
  command: string,
  args: readonly string[] = [],
  settings: {
    readonly directory?: string;
    readonly environment?: Readonly<Record<string, string>>;
    readonly timeout?: number;
  } = {},
): Command {
  const {
    directory = process.cwd(),
    environment = {},
    timeout = DEFAULT_COMMAND_TIMEOUT_MS,
  } = settings;

  return {
    inDirectory: (next) =>
      createCommand(command, args, { ...settings, directory: next }),
    run: async () => {
      const result = await new ExecutionService().executeAsync(
        [command, ...args],
        {
          cwd: directory,
          env: withLocalBinaries(
            sanitizeEnvironment(process.env, environment),
            directory,
          ),
          replaceEnvironment: true,
          timeout,
        },
      );

      return {
        exitCode: result.failure === undefined ? result.status : undefined,
        stderr: result.stderr.replace(FINAL_LINE_BREAK_PATTERN, ""),
        stdout: result.stdout.replace(FINAL_LINE_BREAK_PATTERN, ""),
        timedOut: result.timedOut,
      };
    },
    withEnvironment: (variables) =>
      createCommand(command, args, {
        ...settings,
        environment: { ...environment, ...variables },
      }),
    withTimeout: (milliseconds) =>
      createCommand(command, args, { ...settings, timeout: milliseconds }),
  };
}

/**
 * What one Nx task printed to standard output, without the lines Nx frames it
 * with, so a test can assert on all of it.
 */
export function readTaskOutput(stdout: string): string {
  const [printed = ""] = stdout.split(NX_SUMMARY_PATTERN);

  return printed.replaceAll(NX_TASK_HEADING_PATTERN, "").trim();
}

/**
 * Builds a child-process environment from the inherited keys alone, so
 * `NX_*`, `npm_config_*` and tokens never leak in; overrides win.
 */
export function sanitizeEnvironment(
  source: Readonly<Record<string, string | undefined>> = process.env,
  overrides: Readonly<Record<string, string>> = {},
): Record<string, string> {
  const inherited = INHERITED_ENVIRONMENT_KEYS.flatMap((key) => {
    const value = source[key];

    return value === undefined ? [] : [[key, value] as const];
  });

  return { ...Object.fromEntries(inherited), ...overrides };
}

/**
 * Puts every `node_modules/.bin` from `directory` up to the root, then the
 * directory of the running Node, ahead of `PATH`, so local binaries resolve.
 */
export function withLocalBinaries(
  environment: Readonly<Record<string, string>>,
  directory: string,
): Record<string, string> {
  const local: string[] = [];

  for (
    let current = path.resolve(directory);
    ;
    current = path.dirname(current)
  ) {
    local.push(path.join(current, "node_modules", ".bin"));

    if (path.dirname(current) === current) {
      break;
    }
  }

  const inherited = environment["PATH"];

  return {
    ...environment,
    PATH: [
      ...local,
      path.dirname(process.execPath),
      ...(inherited === undefined || inherited === "" ? [] : [inherited]),
    ].join(path.delimiter),
  };
}

/**
 * Removes the warnings Node prints to a child's stderr, so a test can assert
 * on what the command wrote.
 */
export function withoutNodeWarnings(stderr: string): string {
  return stderr.replace(NODE_WARNING_PATTERN, "");
}

// 🔏 Private Functions
