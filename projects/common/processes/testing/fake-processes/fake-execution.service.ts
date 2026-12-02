import { commandLine, ExecutionService, requireSuccess } from "../../src/index";

import { DEFAULT_RESULT } from "./fake-processes.constants";

import type { Command, ExecutionResult } from "../../src/index";

/**
 * Records every command line run and answers from a script, starting nothing.
 * A command with no script answers `DEFAULT_RESULT`.
 */
export class FakeExecutionService extends ExecutionService {
  // 🔑 Public Fields

  private readonly answers = new Map<string, ExecutionResult>();

  // 🔐 Private Fields

  /** Every command line run, in order, as `commandLine` writes it. */
  public readonly commands: string[] = [];

  // 🔏 Private Methods

  /** Records a command and returns a copy of its scripted answer. */
  private answer(command: Command): ExecutionResult {
    const line = commandLine(command);

    this.commands.push(line);

    return { ...(this.answers.get(line) ?? DEFAULT_RESULT) };
  }

  // 🌎 Public Methods

  /** Records the command and returns its scripted result. */
  public override execute(command: Command): ExecutionResult {
    return this.answer(command);
  }

  /** Records the command and resolves with its scripted result. */
  public override async executeAsync(
    command: Command,
  ): Promise<ExecutionResult> {
    await Promise.resolve();

    return this.answer(command);
  }

  /** Records the command, then throws as the real one does unless it is scripted to exit 0. */
  public override executeOrThrow(command: Command): ExecutionResult {
    const result = this.answer(command);

    requireSuccess(result, commandLine(command));

    return result;
  }

  /** Answers a command line with the given result, merged over `DEFAULT_RESULT`. */
  public script(command: Command, result: Partial<ExecutionResult> = {}): void {
    this.answers.set(commandLine(command), { ...DEFAULT_RESULT, ...result });
  }

  /** Records a detached command, which is never waited on. */
  public override startDetached(command: Command): void {
    this.commands.push(commandLine(command));
  }
}
