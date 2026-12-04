import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import type {
  ExecutionOptions,
  ExecutionResult,
} from "../execution/execution.types";

/** Runs `helm`, so a caller names a subcommand rather than an executable. */
@Injectable()
export class HelmService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Runs `helm` with the arguments and returns what it printed, never throwing. */
  public run(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.execute(["helm", ...args], options);
  }

  /** Runs `helm` without blocking and returns what it printed, never throwing. */
  public async runAsync(
    args: readonly string[],
    options?: ExecutionOptions,
  ): Promise<ExecutionResult> {
    return await this.execution.executeAsync(["helm", ...args], options);
  }

  /** Runs `helm` and throws unless it exits 0, as `set -e` would. */
  public runOrThrow(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.executeOrThrow(["helm", ...args], options);
  }
}
