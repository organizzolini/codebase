// 🛠️ Utilities

import { DEFAULT_IGNORE_PATH } from "./oxfmt.constants";
import { runOxfmt } from "./oxfmt.runner";

import type { OxfmtExecutorContext, OxfmtExecutorOptions } from "./oxfmt.types";

/** Fails one project's task when oxfmt finds an unformatted file under its root. */
export default async function oxfmtExecutor(
  options: OxfmtExecutorOptions,
  context: OxfmtExecutorContext,
): Promise<{ success: boolean }> {
  if (context.projectName === undefined) {
    throw new Error("The oxfmt executor must be run against a project.");
  }

  const root = context.projectGraph.nodes[context.projectName]?.data.root;

  if (root === undefined) {
    throw new Error(
      `The project graph has no project named ${context.projectName}.`,
    );
  }

  const result = await runOxfmt({
    configuration: options.configuration,
    ignorePath: options.ignorePath ?? DEFAULT_IGNORE_PATH,
    mode: options.write === true ? "write" : "check",
    roots: [root],
    workspaceRoot: context.root,
  });

  process.stdout.write(`${result.stdout}${result.stderr}`);

  return { success: result.status === 0 };
}
