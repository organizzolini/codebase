import path from "node:path";

import { z } from "zod";

import type { KnipExecutorOptions } from "./knip.types";
import type {
  Command,
  ExecutionResult,
  NxExecutorRun,
  NxExecutorService,
  NxTool,
} from "@codebase/processes";

/** Runs knip over the workspaces an Nx executor names. */
export class KnipService implements NxTool<KnipExecutorOptions> {
  // 🏗 Dependency Injection

  constructor(private readonly nxExecutor: NxExecutorService) {}

  // 🔐 Private Fields

  /** The part of a knip JSON report read here. */
  private readonly report = z.object({
    issues: z.array(z.object({ file: z.string() })),
  });

  // 🔑 Public Fields

  public readonly judgesCleanExit = true;

  public readonly name = "knip";

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Names each project as a workspace, and asks for JSON only to judge. */
  public buildCommand({
    options,
    purpose,
    roots,
    workspaceRoot,
  }: NxExecutorRun<KnipExecutorOptions>): Command {
    return [
      path.join(workspaceRoot, "node_modules/.bin/knip"),
      "--config",
      options.configuration,
      "--directory",
      workspaceRoot,
      ...(purpose === "fix" ? ["--fix"] : []),
      ...(purpose === "judge" ? ["--reporter", "json"] : []),
      ...roots.flatMap((root) => ["--workspace", root]),
    ];
  }

  /** The workspaces with an issue. An issue outside them all is not theirs, and unreadable output charges none. */
  public chargedRoots(
    { stdout }: Pick<ExecutionResult, "stdout">,
    roots: readonly string[],
  ): ReadonlySet<string> | undefined {
    const report = this.report.safeParse(this.nxExecutor.parseReport(stdout));

    if (!report.success) {
      return undefined;
    }

    const files = report.data.issues.map(({ file }) => file);
    return this.nxExecutor.ownersOf(files, roots).owners;
  }

  /** Whether knip was asked to fix what it can. */
  public fixes(options: KnipExecutorOptions): boolean {
    return options.fix === true;
  }
}
