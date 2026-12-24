import path from "node:path";

// 🌎 Public Functions

/** Whether any glob matches a path. `**` never enters a dot folder. */
export function matchesAny(globs: string[], filePath: string): boolean {
  return globs.some((glob) => path.matchesGlob(filePath, glob));
}

// 🔏 Private Functions
