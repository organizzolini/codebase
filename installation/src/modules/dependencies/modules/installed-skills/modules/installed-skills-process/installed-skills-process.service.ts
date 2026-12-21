import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import type {
  ProcessCommand,
  ProcessResult,
} from "../../installed-skills.types";
import type { ExecutionOptions } from "@codebase/processes";

/**
 * Runs `git`, `pnpm`, and `skills` in the workspace root.
 *
 * The one place this module starts a process, so its tests can fake every
 * one of them while the rest runs for real over a workspace on disk.
 */
@Injectable()
export class InstalledSkillsProcessService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Runs one process to completion in the current directory, returning whether
   * it started and its exit status.
   */
  public run(command: ProcessCommand): ProcessResult {
    const options: ExecutionOptions =
      command.streamOutput === true
        ? { cwd: process.cwd(), output: "inherit" }
        : { cwd: process.cwd() };
    const result = this.execution.execute(
      [command.executable, ...command.args],
      options,
    );

    // A process that never started fails with a system code, such as ENOENT;
    // one killed by a signal did start, and its exit is reported as a failure.
    return {
      available: result.failure?.code === undefined,
      status: result.status,
    };
  }
}
