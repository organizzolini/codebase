import path from "node:path";

import type { Instance } from "@conformetry/configuration";

// 🌎 Public Functions

/**
 * Finds the directory holding an existing module of the given name.
 *
 * Used when a generator adds files to an existing module.
 */
export function findModulePath(args: {
  instances: Instance[];
  moduleName: string;
}): string | undefined {
  const instance = args.instances.find((entry) => {
    return entry.name === args.moduleName;
  });

  return instance === undefined
    ? undefined
    : path.join(instance.path, instance.name);
}

/**
 * Infers where a project keeps its modules, from existing ones.
 *
 * The directory holding the most wins; no modules, no guess.
 */
export function inferModuleParentPath(args: {
  instances: Instance[];
  projectRootPath: string;
}): string | undefined {
  const countsByParent = new Map<string, number>();

  for (const instance of args.instances) {
    // An instance's path is already the parent: the template supplies the
    // folder, so nothing is stripped here.
    const parentPath = instance.path;

    if (!parentPath.startsWith(args.projectRootPath + path.sep)) {
      continue;
    }

    countsByParent.set(parentPath, (countsByParent.get(parentPath) ?? 0) + 1);
  }

  return [...countsByParent.entries()].toSorted(
    ([left, leftCount], [right, rightCount]) => {
      return rightCount - leftCount || left.localeCompare(right);
    },
  )[0]?.[0];
}

/** Matches directory segments against pattern segments, honouring `**`. */
export function matchesSegments(args: {
  directorySegments: string[];
  patternSegments: string[];
}): boolean {
  const [segment, ...restPattern] = args.patternSegments;

  if (segment === undefined) {
    return args.directorySegments.length === 0;
  }

  if (segment === "**") {
    return (
      args.directorySegments.some((_, skipped) => {
        return matchesSegments({
          directorySegments: args.directorySegments.slice(skipped),
          patternSegments: restPattern,
        });
      }) ||
      matchesSegments({ directorySegments: [], patternSegments: restPattern })
    );
  }

  const [first, ...restDirectory] = args.directorySegments;

  return (
    first !== undefined &&
    toSegmentExpression(segment).test(first) &&
    matchesSegments({
      directorySegments: restDirectory,
      patternSegments: restPattern,
    })
  );
}

// 🔏 Private Functions

/** Escapes a segment so only `*` acts as a wildcard in it. */
function toSegmentExpression(segment: string): RegExp {
  const escaped = segment
    .split("*")
    .map((part) => part.replaceAll(/[$()+.?[\\\]^{|}]/g, String.raw`\$&`))
    .join("[^/]*");

  return new RegExp(`^${escaped}$`);
}
