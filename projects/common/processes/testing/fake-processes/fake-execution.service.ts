import { ExecutionService } from "../../src/index";

import { DEFAULT_RESULT } from "./fake-processes.constants";

import type {
  Command,
  ExecutionOptions,
  ExecutionResult,
} from "../../src/index";
import type { FakeExecutionCall } from "./fake-processes.types";

/**
 * Records every command run, with its options, and answers from a script, starting nothing.
 * A command with no script answers `DEFAULT_RESULT`, or what `respond` says.
 */
export class FakeExecutionService extends ExecutionService {
  // 🔐 Private Fields

  private readonly answers = new Map<string, ExecutionResult>();

  private respondTo: (command: Command) => Partial<ExecutionResult> =
    () => ({});

  // 🔑 Public Fields

  /** Every command run, in order, with the options it was given. */
  public readonly calls: FakeExecutionCall[] = [];

  /** Every command line run, in order, as `commandLine` writes it. */
  public readonly commands: string[] = [];

  // 🔏 Private Methods

  /** Records a command and returns a copy of its scripted answer. */
  private answer(
    command: Command,
    options?: ExecutionOptions,
  ): ExecutionResult {
    const line = this.commandLine(command);

    this.calls.push({ command, options });
    this.commands.push(line);

    return {
      ...(this.answers.get(line) ?? {
        ...DEFAULT_RESULT,
        ...this.respondTo(command),
      }),
    };
  }

  // 🌎 Public Methods

  /** Records the command and returns its scripted result. */
  public override execute(
    command: Command,
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.answer(command, options);
  }

  /** Records the command and resolves with its scripted result. */
  public override async executeAsync(
    command: Command,
    options?: ExecutionOptions,
  ): Promise<ExecutionResult> {
    await Promise.resolve();

    return this.answer(command, options);
  }

  /** Records the command, then throws as the real one does unless it is scripted to exit 0. */
  public override executeOrThrow(
    command: Command,
    options?: ExecutionOptions,
  ): ExecutionResult {
    const result = this.answer(command, options);

    this.requireSuccess(result, this.commandLine(command));

    return result;
  }

  /** Answers unscripted commands as `respondTo` says, which may act as they would. */
  public respond(
    respondTo: (command: Command) => Partial<ExecutionResult>,
  ): void {
    this.respondTo = respondTo;
  }

  /** Answers a command line with the given result, merged over `DEFAULT_RESULT`. */
  public script(command: Command, result: Partial<ExecutionResult> = {}): void {
    this.answers.set(this.commandLine(command), {
      ...DEFAULT_RESULT,
      ...result,
    });
  }

  /** Records a detached command, which is never waited on. */
  public override startDetached(command: Command): void {
    this.calls.push({ command, options: undefined });
    this.commands.push(this.commandLine(command));
  }
}
