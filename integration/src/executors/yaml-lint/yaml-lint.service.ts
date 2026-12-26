import { DEFAULT_UV_PROJECT, ERROR_FINDING } from "./yaml-lint.constants";

import type { YamlLintExecutorOptions } from "./yaml-lint.types";
import type {
  Command,
  ExecutionResult,
  NxExecutorRun,
  NxExecutorService,
  NxTool,
} from "@codebase/processes";

/** Runs yamllint through `uv` over the projects an Nx executor names. */
export class YamlLintService implements NxTool<YamlLintExecutorOptions> {
  // 🏗 Dependency Injection

  constructor(private readonly nxExecutor: NxExecutorService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  public readonly name = "yamllint";

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Asks for one line a finding only to judge. */
  public buildCommand({
    options,
    purpose,
    roots,
  }: NxExecutorRun<YamlLintExecutorOptions>): Command {
    return [
      "uv",
      "run",
      "--project",
      options.project ?? DEFAULT_UV_PROJECT,
      "yamllint",
      "-c",
      options.configuration,
      ...(purpose === "judge" ? ["-f", "parsable"] : []),
      ...roots,
    ];
  }

  /** The projects holding a file an error names. */
  public chargedRoots(
    { stderr, stdout }: Pick<ExecutionResult, "stderr" | "stdout">,
    roots: readonly string[],
  ): ReadonlySet<string> {
    const findings = `${stdout}${stderr}`.matchAll(ERROR_FINDING);

    return this.nxExecutor.holdersOf(
      Array.from(findings, ([, file = ""]) => file),
      roots,
    );
  }

  /** Never: yamllint only reads. */
  public fixes(): boolean {
    return false;
  }
}
