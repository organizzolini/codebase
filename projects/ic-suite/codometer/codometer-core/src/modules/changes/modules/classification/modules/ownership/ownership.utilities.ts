// 🌎 Public Functions

/** What every path inside a folder starts with; the tree itself is `.`. */
export function prefixOf(folder: string): string {
  return folder === "." ? "" : `${folder}/`;
}

// 🔏 Private Functions
