import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { readProjectGraph, WORKSPACE_ROOT } from "./mocks";

/** The pre-commit hook's lint-staged configuration. */
const LINT_STAGED = path.join(
  WORKSPACE_ROOT,
  "configuration/repository/lint-staged.config.ts",
);

/** The targets the hook hands `nx affected`, which skips an unknown name in silence. */
function listHookTargets(): string[] {
  const source = readFileSync(LINT_STAGED, "utf8");
  const [, names = ""] =
    /const ANALYSIS_TARGETS = "([^"]+)";/u.exec(source) ?? [];

  return names.split(",").filter((name) => name !== "");
}

describe("the pre-commit hook", () => {
  it("names only targets this workspace has", () => {
    const targets = new Set(
      Object.values(readProjectGraph().nodes).flatMap((node) =>
        Object.keys(node.data.targets ?? {}),
      ),
    );
    const names = listHookTargets();

    expect(names).toContain("coinagerie-measure");
    expect(names.filter((name) => !targets.has(name))).toStrictEqual([]);
  }, 120_000);
});
