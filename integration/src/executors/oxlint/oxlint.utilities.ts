import path from "node:path";

import type {
  AttributedDiagnostics,
  BuildOxlintArguments,
} from "./oxlint.types";

// 🌎 Public Functions

/** Counts error diagnostics per project root from an oxlint JSON report. */
export function attributeDiagnostics(
  output: string,
  roots: readonly string[],
): AttributedDiagnostics | undefined {
  const files = readErrorFiles(output);

  if (files === undefined) {
    return undefined;
  }

  const byRoot = new Map<string, number>();
  let unattributed = 0;

  for (const file of files) {
    const owner = ownerOf(file, roots);

    if (owner === undefined) {
      unattributed += 1;
    } else {
      byRoot.set(owner, (byRoot.get(owner) ?? 0) + 1);
    }
  }

  return { byRoot, unattributed };
}

/** Builds the CLI arguments for one oxlint invocation. */
export function buildOxlintArguments(args: BuildOxlintArguments): string[] {
  return [
    "--config",
    args.configuration,
    "--ignore-path",
    path.join(args.workspaceRoot, args.ignorePath),
    ...(args.fix ? ["--fix"] : []),
    ...(args.format === "json" ? ["-f", "json"] : []),
    ...args.roots.map((root) => `${root}/src`),
  ];
}

// 🔏 Private Functions

/** Extracts the error filename from one diagnostic entry, or `null` for warnings. */
function errorFileOf(diagnostic: unknown): null | string | undefined {
  const filename = isRecord(diagnostic) ? diagnostic["filename"] : undefined;
  const severity = isRecord(diagnostic) ? diagnostic["severity"] : undefined;

  if (typeof filename !== "string" || typeof severity !== "string") {
    return undefined;
  }

  return severity === "error" ? filename : null;
}

/** Whether a parsed JSON value is a key-value record. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Finds the deepest project root enclosing a file path. */
function ownerOf(file: string, roots: readonly string[]): string | undefined {
  const clean = file.replace(/^\.\//u, "");

  return roots
    .filter((root) => clean.startsWith(`${root}/`))
    .toSorted((left, right) => right.length - left.length)[0];
}

/** Reads error-severity filenames from an oxlint JSON report. */
function readErrorFiles(output: string): string[] | undefined {
  let parsed: unknown;

  try {
    parsed = JSON.parse(output);
  } catch {
    return undefined;
  }

  const diagnostics = isRecord(parsed) ? parsed["diagnostics"] : undefined;

  if (!Array.isArray(diagnostics)) {
    return undefined;
  }

  const files: string[] = [];

  for (const diagnostic of diagnostics as unknown[]) {
    const file = errorFileOf(diagnostic);

    if (file === undefined) {
      return undefined;
    }

    if (file !== null) {
      files.push(file);
    }
  }

  return files;
}
