// 🌎 Public Functions

/** What every path inside a folder starts with; the tree itself is `.`. */
export function pathPrefixOf(folder: string): string {
  return folder === "." ? "" : `${folder}/`;
}

// 🔏 Private Functions
