import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import type {
  ExecutionOptions,
  ExecutionResult,
} from "../execution/execution.types";

/** Runs the GitHub CLI, so a caller names a subcommand rather than an executable. */
@Injectable()
export class GithubService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Calls the GitHub REST API, as `gh api` does. */
  public api(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.execute(["gh", "api", ...args], options);
  }

  /** Runs `gh` with the arguments and returns what it printed, never throwing. */
  public run(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.execute(["gh", ...args], options);
  }

  /** Runs `gh` without blocking and returns what it printed, never throwing. */
  public async runAsync(
    args: readonly string[],
    options?: ExecutionOptions,
  ): Promise<ExecutionResult> {
    return await this.execution.executeAsync(["gh", ...args], options);
  }

  /** Runs `gh` and throws unless it exits 0, as `set -e` would. */
  public runOrThrow(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.executeOrThrow(["gh", ...args], options);
  }
}
