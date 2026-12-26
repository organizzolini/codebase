import path from "node:path";

import { FINDING, MARKDOWN_LINT_BINARY } from "./markdown-lint.constants";

import type { MarkdownLintExecutorOptions } from "./markdown-lint.types";
import type {
  Command,
  ExecutionResult,
  NxExecutorRun,
  NxExecutorService,
  NxTool,
} from "@codebase/processes";

/** Runs markdownlint-cli2 over the projects an Nx executor names. */
export class MarkdownLintService implements NxTool<MarkdownLintExecutorOptions> {
  // 🏗 Dependency Injection

  constructor(private readonly nxExecutor: NxExecutorService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  public readonly name = "markdownlint-cli2";

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Names every Markdown file under each project. */
  public buildCommand({
    options,
    purpose,
    roots,
    workspaceRoot,
  }: NxExecutorRun<MarkdownLintExecutorOptions>): Command {
    return [
      path.join(workspaceRoot, MARKDOWN_LINT_BINARY),
      ...(purpose === "fix" ? ["--fix"] : []),
      "--config",
      options.configuration,
      ...roots.map((root) => `${root}/**/*.md`),
    ];
  }

  /** The projects holding a file a finding names. */
  public chargedRoots(
    { stderr, stdout }: Pick<ExecutionResult, "stderr" | "stdout">,
    roots: readonly string[],
  ): ReadonlySet<string> {
    const findings = `${stdout}${stderr}`.matchAll(FINDING);

    return this.nxExecutor.holdersOf(
      Array.from(findings, ([, file = ""]) => file),
      roots,
    );
  }

  /** Whether markdownlint-cli2 was asked to fix what it can. */
  public fixes(options: MarkdownLintExecutorOptions): boolean {
    return options.fix === true;
  }
}
