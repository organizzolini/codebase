import path from "node:path";

import type { SpellCheckExecutorOptions } from "./spell-check.types";
import type {
  Command,
  ExecutionResult,
  NxExecutorRun,
  NxExecutorService,
  NxTool,
} from "@codebase/processes";

/** Runs cspell over the projects an Nx executor names. */
export class SpellCheckService implements NxTool<SpellCheckExecutorOptions> {
  // 🏗 Dependency Injection

  constructor(private readonly nxExecutor: NxExecutorService) {}

  // 🔐 Private Fields

  /** Matches the leading path of one cspell finding line (`path:line:column - ...`). */
  private readonly finding = /^(\S.*?):\d+:\d+ - /gmu;

  /** The files under a project that cspell reads. */
  private readonly spellCheckedFiles =
    "**/*.{ts,tsx,js,jsx,mts,cts,mjs,cjs,json,jsonc,json5,css,scss,html,yaml,yml,md,mdx,py,ipynb,sql}";

  // 🔑 Public Fields

  public readonly name = "cspell";

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Names every file cspell reads under each project. */
  public buildCommand({
    options,
    roots,
    workspaceRoot,
  }: NxExecutorRun<SpellCheckExecutorOptions>): Command {
    return [
      path.join(workspaceRoot, "node_modules/.bin/cspell"),
      "--config",
      options.configuration,
      ...roots.map((root) => `${root}/${this.spellCheckedFiles}`),
      "--no-progress",
      "--no-summary",
      "--gitignore",
      "--gitignore-root",
      ".",
    ];
  }

  /** The projects holding a file a finding names. */
  public chargedRoots(
    { stderr, stdout }: Pick<ExecutionResult, "stderr" | "stdout">,
    roots: readonly string[],
  ): ReadonlySet<string> {
    const findings = `${stdout}${stderr}`.matchAll(this.finding);

    return this.nxExecutor.holdersOf(
      Array.from(findings, ([, file = ""]) => file),
      roots,
    );
  }

  /** Never: cspell only reads. */
  public fixes(): boolean {
    return false;
  }
}
