import path from "node:path";

import { z } from "zod";

import type { DependencyCruiserExecutorOptions } from "./dependency-cruiser.types";
import type {
  Command,
  ExecutionResult,
  NxExecutorRun,
  NxExecutorService,
  NxTool,
} from "@codebase/processes";

/** Runs dependency-cruiser over the source of the projects an Nx executor names. */
export class DependencyCruiserService implements NxTool<DependencyCruiserExecutorOptions> {
  // 🏗 Dependency Injection

  constructor(private readonly nxExecutor: NxExecutorService) {}

  // 🔐 Private Fields

  /** The part of a dependency-cruiser JSON report read here. */
  private readonly report = z.object({
    summary: z.object({
      violations: z.array(
        z.object({
          from: z.string(),
          rule: z.object({ severity: z.string() }),
        }),
      ),
    }),
  });

  // 🔑 Public Fields

  public readonly name = "dependency-cruiser";

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Names each project's `src`, and asks for JSON only to judge. */
  public buildCommand({
    options,
    purpose,
    roots,
    workspaceRoot,
  }: NxExecutorRun<DependencyCruiserExecutorOptions>): Command {
    return [
      path.join(workspaceRoot, "node_modules/.bin/depcruise"),
      ...roots.map((root) => `${root}/src`),
      "--config",
      options.configuration,
      ...(purpose === "judge" ? ["--output-type", "json"] : []),
    ];
  }

  /** The projects with an error. Unreadable output, or an error outside them all, charges none. */
  public chargedRoots(
    { stdout }: Pick<ExecutionResult, "stdout">,
    roots: readonly string[],
  ): ReadonlySet<string> | undefined {
    const report = this.report.safeParse(this.nxExecutor.parseReport(stdout));

    if (!report.success) {
      return undefined;
    }

    const files = report.data.summary.violations
      .filter(({ rule }) => rule.severity === "error")
      .map(({ from }) => from);
    const { owners, strays } = this.nxExecutor.ownersOf(files, roots);

    return strays > 0 ? undefined : owners;
  }

  /** Never: dependency-cruiser only reads. */
  public fixes(): boolean {
    return false;
  }
}
