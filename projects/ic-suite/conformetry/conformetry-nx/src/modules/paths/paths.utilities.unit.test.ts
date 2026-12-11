import { mkdir } from "node:fs/promises";
import path from "node:path";

import { FsTree } from "nx/src/generators/tree";
import { describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";

import { findNestedModulePath } from "./paths.utilities";

describe(findNestedModulePath, () => {
  const readWorkspaceRoot = useTemporaryDirectory("nx-paths-utilities");

  it("finds a module only inside a folder named like the scope root", async () => {
    const workspaceRoot = readWorkspaceRoot();
    const scopeRoot = path.join(workspaceRoot, "app/src/parts");

    await mkdir(path.join(scopeRoot, "feature/parts/beta/parts/gamma"), {
      recursive: true,
    });
    await mkdir(path.join(scopeRoot, "feature/loose/stray"), {
      recursive: true,
    });

    const tree = new FsTree(workspaceRoot, false);
    const find = (moduleName: string): string | undefined => {
      return findNestedModulePath({
        moduleName,
        scopeRoot,
        tree,
        workspaceRoot,
      });
    };

    expect(find("beta")).toBe(path.join(scopeRoot, "feature/parts/beta"));
    expect(find("gamma")).toBe(
      path.join(scopeRoot, "feature/parts/beta/parts/gamma"),
    );
    // Top-level folders, other folders, and absent names are no module.
    expect(find("feature")).toBeUndefined();
    expect(find("stray")).toBeUndefined();
    expect(find("missing")).toBeUndefined();
  });
});
