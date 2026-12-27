import path from "node:path";

import { DEFAULT_IGNORE_PATH, MODES, OXFMT_BINARY } from "./oxfmt.constants";

import type { OxfmtExecutorOptions } from "./oxfmt.types";
import type {
  Command,
  ExecutionResult,
  NxExecutorRun,
  NxExecutorService,
  NxTool,
} from "@codebase/processes";

/** Runs oxfmt over the projects an Nx executor names. */
export class OxfmtService implements NxTool<OxfmtExecutorOptions> {
  // 🏗 Dependency Injection

  constructor(private readonly nxExecutor: NxExecutorService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  public readonly fixesTogether = true;

  public readonly name = "oxfmt";

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Lists the unformatted files to judge, and describes them to report. */
  public buildCommand({
    options,
    purpose,
    roots,
    workspaceRoot,
  }: NxExecutorRun<OxfmtExecutorOptions>): Command {
    return [
      path.join(workspaceRoot, OXFMT_BINARY),
      "-c",
      options.configuration,
      "--ignore-path",
      options.ignorePath ?? DEFAULT_IGNORE_PATH,
      MODES[purpose],
      ...roots,
    ];
  }

  /** The projects holding a file `--list-different` names, one a line. */
  public chargedRoots(
    { stdout }: Pick<ExecutionResult, "stdout">,
    roots: readonly string[],
  ): ReadonlySet<string> {
    return this.nxExecutor.holdersOf(
      stdout.split("\n").map((line) => line.trim()),
      roots,
    );
  }

  /** Whether oxfmt was asked to write what it formats. */
  public fixes(options: OxfmtExecutorOptions): boolean {
    return options.write === true;
  }
}
