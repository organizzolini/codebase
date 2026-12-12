import { ERROR_FINDING } from "./yaml-lint.constants";

import type { BuildYamlLintArguments } from "./yaml-lint.types";

// 🌎 Public Functions

/** Builds the arguments passed to `uv` for one yamllint run over the given roots. */
export function buildYamlLintArguments(args: BuildYamlLintArguments): string[] {
  return [
    "run",
    "--project",
    args.project,
    "yamllint",
    "-c",
    args.configuration,
    ...(args.format === "parsable" ? ["-f", "parsable"] : []),
    ...args.roots,
  ];
}

/** The roots an error finding is charged to: every one whose directory holds it. */
export function chargedRoots(
  output: string,
  roots: readonly string[],
): ReadonlySet<string> {
  const charged = new Set<string>();

  for (const [, rawFile = ""] of output.matchAll(ERROR_FINDING)) {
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
