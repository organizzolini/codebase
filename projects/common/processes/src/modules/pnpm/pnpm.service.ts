import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import type {
  ExecutionOptions,
  ExecutionResult,
} from "../execution/execution.types";

/** Runs `pnpm`, so a caller names a subcommand rather than an executable. */
@Injectable()
export class PnpmService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Runs a binary from the workspace's dependencies, as `pnpm exec` does. */
  public exec(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.execute(["pnpm", "exec", ...args], options);
  }

  /** Runs `pnpm` with the arguments and returns what it printed, never throwing. */
  public run(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.execute(["pnpm", ...args], options);
  }

  /** Runs `pnpm` without blocking and returns what it printed, never throwing. */
  public async runAsync(
    args: readonly string[],
    options?: ExecutionOptions,
  ): Promise<ExecutionResult> {
    return await this.execution.executeAsync(["pnpm", ...args], options);
  }

  /** Runs `pnpm` and throws unless it exits 0, as `set -e` would. */
  public runOrThrow(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.executeOrThrow(["pnpm", ...args], options);
  }
}
