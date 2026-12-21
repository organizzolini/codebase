import path from "node:path";

import { ExecutionService } from "@codebase/processes";

import type {
  AttributedViolations,
  BuildDependencyCruiserArguments,
} from "./dependency-cruiser.types";
import type { ExecutionResult } from "@codebase/processes";

// 🌎 Public Functions

/**
 * Counts a dependency-cruiser JSON report's error violations per project root,
 * by each source file's deepest enclosing root. Returns `undefined` for non-report output.
 */
export function attributeViolations(
  output: string,
  roots: readonly string[],
): AttributedViolations | undefined {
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

/** Builds the arguments of one dependency-cruiser run over the given project roots. */
export function buildDependencyCruiserArguments(
  args: BuildDependencyCruiserArguments,
): string[] {
  return [
    ...args.roots.map((root) => `${root}/src`),
    "--config",
    args.configuration,
    ...(args.format === "json" ? ["--output-type", "json"] : []),
  ];
}

/**
 * Runs dependency-cruiser over the given project roots and returns what it printed.
 * The one place depcruise starts, so single and batch runs match.
 */
export async function runDependencyCruiser(
  args: BuildDependencyCruiserArguments & { workspaceRoot: string },
): Promise<ExecutionResult> {
  const execution = new ExecutionService();
  const result = await execution.executeAsync(
    [
      path.join(args.workspaceRoot, "node_modules/.bin/depcruise"),
      ...buildDependencyCruiserArguments(args),
    ],
    { cwd: args.workspaceRoot },
  );

  // A binary that never started printed nothing, so its reason is all there is to show.
  return { ...result, stderr: execution.stderrOf(result) };
}

// 🔏 Private Functions

/** Extracts the error source file from one violation entry, or `null` if invalid. */
function errorFileOf(violation: unknown): null | string | undefined {
  const from = isRecord(violation) ? violation["from"] : undefined;
  const rule = isRecord(violation) ? violation["rule"] : undefined;
  const severity = isRecord(rule) ? rule["severity"] : undefined;

  if (typeof from !== "string" || typeof severity !== "string") {
    return undefined;
  }

  return severity === "error" ? from : null;
}

/** Whether a parsed JSON value is an object rather than a scalar or array. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * The deepest project root holding a file, matched on whole path segments so
 * a nested project's files are not its parent's.
 */
function ownerOf(file: string, roots: readonly string[]): string | undefined {
  const clean = file.replace(/^\.\//u, "");

  return roots
    .filter((root) => clean.startsWith(`${root}/`))
    .toSorted((left, right) => right.length - left.length)[0];
}

/**
 * Reads error-severity violation source paths from a depcruise JSON report.
 * Warnings do not fail a project; non-report output returns `undefined`.
 */
function readErrorFiles(output: string): string[] | undefined {
  let parsed: unknown;

  try {
    parsed = JSON.parse(output);
  } catch {
    return undefined;
  }

  const summary = isRecord(parsed) ? parsed["summary"] : undefined;
  const violations = isRecord(summary) ? summary["violations"] : undefined;

  if (!Array.isArray(violations)) {
    return undefined;
  }

  const files: string[] = [];

  for (const violation of violations as unknown[]) {
    const file = errorFileOf(violation);

    if (file === undefined) {
      return undefined;
    }

    if (file !== null) {
      files.push(file);
    }
  }

  return files;
}
