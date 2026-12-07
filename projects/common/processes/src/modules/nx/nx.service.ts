import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";
import { requireSuccess } from "../execution/execution.utilities";

import type {
  ExecutionOptions,
  ExecutionResult,
} from "../execution/execution.types";

/** Runs the Nx commands several projects share, failing as `set -e` would. */
@Injectable()
export class NxService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Writes the project graph to `file`. */
  public graph(file: string): void {
    requireSuccess(
      this.execution.execute(["pnpm", "exec", "nx", "graph", `--file=${file}`]),
      "pnpm exec nx graph",
    );
  }

  /** Runs `nx` through `pnpm exec`, with the arguments after `nx`. */
  public run(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.execute(["pnpm", "exec", "nx", ...args], options);
  }

  /** Names the projects matching a comma-separated pattern list. */
  public showProjects(patterns: string): string[] {
    const shown = requireSuccess(
      this.execution.execute([
        "pnpm",
        "exec",
        "nx",
        "show",
        "projects",
        "--projects",
        patterns,
        "--json",
      ]),
      "pnpm exec nx show projects",
    );

    return JSON.parse(shown) as string[];
  }
}
