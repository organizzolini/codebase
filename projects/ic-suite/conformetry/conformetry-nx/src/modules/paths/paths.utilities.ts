import path from "node:path";

import type { Tree } from "@nx/devkit";

// 🌎 Public Functions

/**
 * Finds a folder of the given name inside any folder named like the scope root.
 *
 * A nested module, such as a component in another component's `components/` folder, is no instance, so its place under the scope root identifies it. Folders directly under the scope root do not count.
 */
export function findNestedModulePath(args: {
  moduleName: string;
  scopeRoot: string;
  tree: Tree;
  workspaceRoot: string;
}): string | undefined {
  const scopeRoot = toTreePath({
    absolutePath: args.scopeRoot,
    workspaceRoot: args.workspaceRoot,
  });
  const found = searchFolder({
    directory: scopeRoot,
    moduleName: args.moduleName,
    parentName: path.posix.basename(scopeRoot),
    scopeRoot,
    tree: args.tree,
  });

  return found === undefined
    ? undefined
    : path.resolve(args.workspaceRoot, found);
}

// 🔏 Private Functions

/** Searches a folder's subfolders depth-first for the module. */
function searchFolder(args: {
  directory: string;
  moduleName: string;
  parentName: string;
  scopeRoot: string;
  tree: Tree;
}): string | undefined {
  for (const child of args.tree.children(args.directory)) {
    const childPath = path.posix.join(args.directory, child);

    if (args.tree.isFile(childPath)) {
      continue;
    }

    if (
      child === args.moduleName &&
      args.directory !== args.scopeRoot &&
      path.posix.basename(args.directory) === args.parentName
    ) {
      return childPath;
    }

    const found = searchFolder({ ...args, directory: childPath });

    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
}

/** A workspace-relative, forward-slashed path, as a tree reads it. */
function toTreePath(args: {
  absolutePath: string;
  workspaceRoot: string;
}): string {
  return path
    .relative(args.workspaceRoot, args.absolutePath)
    .split(path.sep)
    .join("/");
}
