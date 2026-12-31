import path from "node:path";

import { createFileTree } from "@codebase/testing";

/** Fake workspaces in gitignored `tmp/`; system temp fails on Linux. */
const TEMPORARY_ROOT = path.join(import.meta.dirname, "..", "tmp");

/**
 * Writes a workspace for the running test and returns its root, a repository
 * of its own as this one's rules ignore `tmp/`.
 */
export function createFakeWorkspace(
  files: Readonly<Record<string, string>>,
): string {
  return createFileTree(files, {
    label: "workspace",
    parent: TEMPORARY_ROOT,
    repository: true,
  });
}
