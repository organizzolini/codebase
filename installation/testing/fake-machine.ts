import { vi } from "vitest";

import { createProcessesFake } from "@codebase/processes/testing";

import type {
  Command,
  ExecutionOptions,
  ExecutionResult,
  ExecutionService,
  SupervisorService,
} from "@codebase/processes";
import type { Provider } from "@nestjs/common";

/** What a fake machine is made of. */
export interface FakeMachine {
  /** Commands that exist on `PATH`. */
  installed?: string[];
  /** The operating system the machine runs. Defaults to macOS, which setup was written for. */
  platform?: NodeJS.Platform;
  /**
   * What a command line prints, keyed by the line itself, such as
   * `"uv --version"`. A line not listed succeeds and prints nothing.
   */
  responses?: Record<string, Partial<ExecutionResult>>;
  /**
   * Output per successive run, keyed like `responses`. The last entry repeats
   * once the list runs out. Wins over `responses`.
   */
  sequences?: Record<string, Partial<ExecutionResult>[]>;
}

/** A fake machine and the account it keeps of itself. */
export interface FakeMachineRecord {
  /** Every command line asked to run, in order. A wait is recorded as `sleep <seconds>`. */
  commands: string[];
  /** Every command line started detached, in order. */
  detached: string[];
  /** The options each command line was run with, keyed by the line, last run winning. */
  options: Map<string, ExecutionOptions>;
  /** The processes fakes, ready to be provided in place of the real services. */
  providers: Provider[];
}

/**
 * Builds the processes fakes over a machine that touches no real process.
 * It answers from the given machine and records each command line.
 */
export function createFakeMachine(
  machine: FakeMachine = {},
): FakeMachineRecord {
  const fake = createProcessesFake();
  const execution: ExecutionService = fake.execution;
  const supervisor: SupervisorService = fake.supervisor;
  const installed = new Set(machine.installed);
  const counts = new Map<string, number>();
  const detached: string[] = [];
  const options = new Map<string, ExecutionOptions>();
  const execute = execution.execute.bind(execution);
  const executeAsync = execution.executeAsync.bind(execution);
  const executeOrThrow = execution.executeOrThrow.bind(execution);
  const startDetached = execution.startDetached.bind(execution);

  /** Scripts the answer this run gets, and notes its options. */
  const prepare = (
    command: Command,
    runOptions: ExecutionOptions | undefined,
  ): void => {
    const line = execution.commandLine(command);
    const sequence = machine.sequences?.[line];
    const run = counts.get(line) ?? 0;

    counts.set(line, run + 1);
    options.set(line, runOptions ?? {});
    fake.script(
      command,
      (sequence === undefined
        ? undefined
        : sequence[Math.min(run, sequence.length - 1)]) ??
        machine.responses?.[line],
    );
  };

  vi.spyOn(execution, "execute").mockImplementation((command, runOptions) => {
    prepare(command, runOptions);

    return execute(command, runOptions);
  });
  vi.spyOn(execution, "executeAsync").mockImplementation(
    async (command, runOptions) => {
      prepare(command, runOptions);

      return executeAsync(command, runOptions);
    },
  );
  vi.spyOn(execution, "executeOrThrow").mockImplementation(
    (command, runOptions) => {
      prepare(command, runOptions);

      return executeOrThrow(command, runOptions);
    },
  );
  vi.spyOn(execution, "startDetached").mockImplementation((command) => {
    startDetached(command);
    // Detached lines are kept apart from the commands that ran to completion.
    fake.commands.pop();
    detached.push(execution.commandLine(command));
  });
  vi.spyOn(supervisor, "wait").mockImplementation(async (seconds) => {
    fake.commands.push(`sleep ${String(seconds)}`);
    await Promise.resolve();
  });
  vi.spyOn(fake.locator, "locate").mockImplementation((command) =>
    installed.has(command) ? `/usr/local/bin/${command}` : undefined,
  );
  vi.spyOn(fake.locator, "platform").mockReturnValue(
    machine.platform ?? "darwin",
  );

  return {
    commands: fake.commands,
    detached,
    options,
    providers: fake.providers,
  };
}
