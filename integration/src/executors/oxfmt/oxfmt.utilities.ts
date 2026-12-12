import type { BuildOxfmtArguments } from "./oxfmt.types";

// 🌎 Public Functions

/** Builds the CLI arguments for one oxfmt invocation. */
export function buildOxfmtArguments(args: BuildOxfmtArguments): string[] {
  return [
    "-c",
    args.configuration,
    "--ignore-path",
    args.ignorePath,
    `--${args.mode}`,
    ...args.roots,
  ];
}

/** Charges unformatted file lines from `oxfmt --list-different` to enclosing roots. */
export function chargedRoots(
  stdout: string,
  roots: readonly string[],
): ReadonlySet<string> {
  const charged = new Set<string>();

  for (const rawLine of stdout.split("\n")) {
    const file = rawLine.trim().replace(/^\.\//u, "");

    for (const root of roots) {
      if (file.startsWith(`${root}/`)) {
        charged.add(root);
      }
    }
  }

  return charged;
}

// 🔏 Private Functions
