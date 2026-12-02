import path from "node:path";

import { vi } from "vitest";

import { commandLine } from "@codebase/processes";

import type {
  Command,
  ExecutionOptions,
  ExecutionResult,
} from "@codebase/processes";
import type { createProcessesFake } from "@codebase/processes/testing";

/** Workspaces go in this project, never the OS temp directory. */
export const TEMPORARY_ROOT = path.resolve(import.meta.dirname, "../tmp");

/** One command run, as its line and the options it ran with. */
export interface CommandCall {
  line: string;
  options: ExecutionOptions;
}

/** Runs as a command is about to run, such as to write the file it reads. */
export type CommandEffect = (command: Command) => void;

/** A processes fake, as `buildProcessesTestingModule` returns it. */
export type ProcessesFake = ReturnType<typeof createProcessesFake>;

/** One answer, or one per call in turn with the last repeating. */
export type ScriptedCommand =
  | Partial<ExecutionResult>
  | readonly Partial<ExecutionResult>[];

/** Tells a sequence of answers from a single one. */
const isSequence = (
  scripted: ScriptedCommand,
): scripted is readonly Partial<ExecutionResult>[] => Array.isArray(scripted);

/** Finds the exact entry, else the longest matching ` *` prefix. */
const lookUp = <Value>(
  script: Readonly<Record<string, Value>>,
  line: string,
): undefined | Value => {
  if (Object.hasOwn(script, line)) {
    return script[line];
  }

  let prefix: string | undefined;

  for (const key of Object.keys(script)) {
    if (
      key.endsWith(" *") &&
      line.startsWith(key.slice(0, -1)) &&
      key.length > (prefix?.length ?? 0)
    ) {
      prefix = key;
    }
  }

  return prefix === undefined ? undefined : script[prefix];
};

/**
 * Answers the processes fake from a script keyed by command line, where a key
 * ending in ` *` matches every line starting with it. A line the script does
 * not name still succeeds, as the fake always does. An effect runs before its
 * command answers, so it can write the file the command was asked to make.
 * @returns Every command run from now on, in order, with its options.
 */
export function scriptCommands(
  fake: ProcessesFake,
  script: Readonly<Record<string, ScriptedCommand>>,
  effects: Readonly<Record<string, CommandEffect>> = {},
): CommandCall[] {
  const { execution } = fake;
  const answered = new Map<string, number>();
  const runs: CommandCall[] = [];

  const answer = (command: Command, options: ExecutionOptions = {}): void => {
    const line = commandLine(command);

    runs.push({ line, options });
    lookUp(effects, line)?.(command);

    const scripted = lookUp(script, line);

    if (scripted === undefined) {
      return;
    }

    const call = answered.get(line) ?? 0;
    const sequence = isSequence(scripted) ? scripted : [scripted];

    answered.set(line, call + 1);
    execution.script(command, sequence[Math.min(call, sequence.length - 1)]);
  };

  const execute = execution.execute.bind(execution);
  vi.spyOn(execution, "execute").mockImplementation(
    (command: Command, options?: ExecutionOptions) => {
      answer(command, options);

      return execute(command);
    },
  );

  const executeAsync = execution.executeAsync.bind(execution);
  vi.spyOn(execution, "executeAsync").mockImplementation(
    async (command: Command, options?: ExecutionOptions) => {
      answer(command, options);

      return executeAsync(command);
    },
  );

  return runs;
}

/** The lines run with standard output inherited, which the old runner called streams. */
export function streamedLines(calls: readonly CommandCall[]): string[] {
  return calls
    .filter(({ options }) => options.output === "inherit")
    .map(({ line }) => line);
}
