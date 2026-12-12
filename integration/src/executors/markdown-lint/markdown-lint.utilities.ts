import { FINDING } from "./markdown-lint.constants";

import type { BuildMarkdownLintArguments } from "./markdown-lint.types";

// 🌎 Public Functions

/** Builds the arguments of one markdownlint-cli2 run over the given project roots. */
export function buildMarkdownLintArguments(
  args: BuildMarkdownLintArguments,
): string[] {
  return [
    ...(args.fix ? ["--fix"] : []),
    "--config",
    args.configuration,
    ...args.roots.map((root) => `${root}/**/*.md`),
  ];
}

/** The roots a finding is charged to: every one whose directory holds it. */
export function chargedRoots(
  output: string,
  roots: readonly string[],
): ReadonlySet<string> {
  const charged = new Set<string>();

  for (const [, rawFile = ""] of output.matchAll(FINDING)) {
    const file = rawFile.replace(/^\.\//u, "");

    for (const root of roots) {
      if (file.startsWith(`${root}/`)) {
        charged.add(root);
      }
    }
  }

  return charged;
}

// 🔏 Private Functions
