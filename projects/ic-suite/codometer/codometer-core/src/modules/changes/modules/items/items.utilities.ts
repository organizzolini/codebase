import path from "node:path";

// 🌎 Public Functions

/** Whether a file counts for a type's items: one on `ignore` only when the type counts those. */
export function isCounted(
  ignore: string[],
  { countsIgnored }: { countsIgnored: boolean },
  filePath: string,
): boolean {
  return countsIgnored || !matchesAny(ignore, filePath);
}

/** Whether any glob matches a path. `**` never enters a dot folder. */
export function matchesAny(globs: string[], filePath: string): boolean {
  return globs.some((glob) => path.matchesGlob(filePath, glob));
}

// 🔏 Private Functions
