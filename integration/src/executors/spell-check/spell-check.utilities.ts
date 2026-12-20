import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import type { BuildCspellArguments } from "./spell-check.types";
import type { ExecutionResult } from "@codebase/processes";

// 🌎 Public Functions

/** Builds the arguments of one cspell run over the given project roots. */
export function buildCspellArguments(args: BuildCspellArguments): string[] {
  const spellCheckedFiles =
    "**/*.{ts,tsx,js,jsx,mts,cts,mjs,cjs,json,jsonc,json5,css,scss,html,yaml,yml,md,mdx,py,ipynb,sql}";

  return [
    "--config",
    args.configuration,
    ...args.roots.map((root) => `${root}/${spellCheckedFiles}`),
    "--no-progress",
    "--no-summary",
    "--gitignore",
    "--gitignore-root",
    ".",
  ];
}

/** The roots a finding is charged to: every one whose directory holds it. */
export function chargedRoots(
  output: string,
  roots: readonly string[],
): ReadonlySet<string> {
  const charged = new Set<string>();
  const findingPattern = /^(?<file>\S.*?):\d+:\d+ - /gmu;

  for (const match of output.matchAll(findingPattern)) {
    const file = (match.groups?.["file"] ?? "").replace(/^\.\//u, "");

    for (const root of roots) {
      if (file.startsWith(`${root}/`)) {
        charged.add(root);
      }
    }
  }

  return charged;
}

/**
 * Runs cspell over the given roots and returns what it printed.
 * The one place cspell starts, so single and batch runs match.
 */
export async function runCspell(
  args: BuildCspellArguments & { workspaceRoot: string },
): Promise<ExecutionResult> {
  const execution = new ExecutionService();
  const result = await execution.executeAsync([
    path.join(args.workspaceRoot, "node_modules/.bin/cspell"),
    ...buildCspellArguments(args),
  ]);

  // A binary that never started printed nothing, so its reason is all there is to show.
  return { ...result, stderr: execution.stderrOf(result) };
}

// 🔏 Private Functions
