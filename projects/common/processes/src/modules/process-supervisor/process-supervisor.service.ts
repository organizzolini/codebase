import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import { MILLISECONDS_PER_SECOND } from "./process-supervisor.constants";

import type {
  Command,
  ExecutionOptions,
  ExecutionResult,
} from "../execution/execution.types";

/**
 * Runs several processes in order, starts one that outlives this process, and waits.
 *
 * Every child process goes through `ExecutionService`, so a test replaces that one class.
 */
@Injectable()
export class ProcessSupervisorService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Starts a command that keeps running after this process, and returns without waiting for it. */
  public detach(command: Command): void {
    this.execution.startDetached(command);
  }

  /**
   * Runs commands in order, stopping at the first that fails. Returns their
   * output concatenated, and the status of the last command run.
   */
  public sequence(
    commands: readonly Command[],
    options: ExecutionOptions = {},
  ): ExecutionResult {
    let finished: ExecutionResult = {
      status: 0,
      stderr: "",
      stdout: "",
      timedOut: false,
    };

    for (const command of commands) {
      const step = this.execution.execute(command, options);

      finished = {
        ...(step.failure === undefined ? {} : { failure: step.failure }),
        status: step.status,
        stderr: finished.stderr + step.stderr,
        stdout: finished.stdout + step.stdout,
        timedOut: finished.timedOut || step.timedOut,
      };

      if (step.status !== 0) {
        break;
      }
    }

    return finished;
  }

  /** Waits the given number of seconds. */
  public async wait(seconds: number): Promise<void> {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, seconds * MILLISECONDS_PER_SECOND);
    });
  }
}
