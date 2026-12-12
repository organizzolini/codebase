import path from "node:path";

import type { FolderReader } from "./generation.types";

// 🌎 Public Functions

/**
 * Finds the unit named `parent` under the scope root and returns the folder its children go in.
 *
 * A unit sits directly in the scope root, or in a folder named like it (`components/<a>/components/<b>`), at any depth. Refuses an unknown name and an ambiguous one, never choosing the first match.
 */
export function resolveParentDirectory(args: {
  parent: string;
  reader: FolderReader;
  scopeRoot: string;
}): string {
  const matches = findUnits({
    directory: args.scopeRoot,
    parent: args.parent,
    reader: args.reader,
    scopeName: path.posix.basename(args.scopeRoot),
    scopeRoot: args.scopeRoot,
  }).toSorted();
  const [match] = matches;

  if (match === undefined) {
    throw new Error(
      `No unit named ${args.parent} under ${args.scopeRoot}. Generate it first, or name an existing one.`,
    );
  }

  if (matches.length > 1) {
    throw new Error(
      `${args.parent} names more than one unit under ${args.scopeRoot}: ${matches.join(", ")}.`,
    );
  }

  return path.posix.join(match, path.posix.basename(args.scopeRoot));
}

// 🔏 Private Functions

/** Collects every folder named `parent` that sits where a unit belongs. */
function findUnits(args: {
  directory: string;
  parent: string;
  reader: FolderReader;
  scopeName: string;
  scopeRoot: string;
}): string[] {
  const found: string[] = [];

  for (const child of args.reader.children(args.directory)) {
    const childPath = path.posix.join(args.directory, child);

    if (args.reader.isFile(childPath)) {
      continue;
    }

    if (
      child === args.parent &&
      (args.directory === args.scopeRoot ||
        path.posix.basename(args.directory) === args.scopeName)
    ) {
      found.push(childPath);
    }

    found.push(...findUnits({ ...args, directory: childPath }));
  }

  return found;
}
