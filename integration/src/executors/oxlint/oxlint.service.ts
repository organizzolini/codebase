import path from "node:path";

import { z } from "zod";

import { DEFAULT_IGNORE_PATH, OXLINT_BINARY } from "./oxlint.constants";

import type { OxlintExecutorOptions } from "./oxlint.types";
import type {
  Command,
  ExecutionResult,
  NxExecutorRun,
  NxExecutorService,
  NxTool,
} from "@codebase/processes";

/** Runs oxlint over the projects an Nx executor names. */
export class OxlintService implements NxTool<OxlintExecutorOptions> {
  // 🏗 Dependency Injection

  constructor(private readonly nxExecutor: NxExecutorService) {}

  // 🔐 Private Fields

  /** The part of an oxlint JSON report read here. */
  private readonly report = z.object({
    diagnostics: z.array(
      z.object({ filename: z.string(), severity: z.string() }),
    ),
  });

  // 🔑 Public Fields

  public readonly fixesTogether = true;

  public readonly name = "oxlint";

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Asks for JSON only to judge. */
  public buildCommand({
    options,
    purpose,
    roots,
    workspaceRoot,
  }: NxExecutorRun<OxlintExecutorOptions>): Command {
    return [
      path.join(workspaceRoot, OXLINT_BINARY),
      "--config",
      options.configuration,
      "--ignore-path",
      path.join(workspaceRoot, options.ignorePath ?? DEFAULT_IGNORE_PATH),
      ...(purpose === "fix" ? ["--fix"] : []),
      ...(purpose === "judge" ? ["-f", "json"] : []),
      ...roots,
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

    const files = report.data.diagnostics
      .filter(({ severity }) => severity === "error")
      .map(({ filename }) => filename);
    const { owners, strays } = this.nxExecutor.ownersOf(files, roots);

    return strays > 0 ? undefined : owners;
  }

  /** Whether oxlint was asked to fix what it can. */
  public fixes(options: OxlintExecutorOptions): boolean {
    return options.fix === true;
  }
}
