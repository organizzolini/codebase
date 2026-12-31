// 🔐 Private Constants

// 🔑 Public Constants

/** The module an `import`, `export` or `require` names. */
export const IMPORTED_MODULE =
  /\b(?:from|import|require)\s*\(?\s*["'](?<name>[^"']+)["']/gu;

/** A whole `import type` or `export type`, which loads nothing. */
export const TYPE_IMPORT =
  /\b(?:import|export)\s+type\s[^"';]*["'][^"']+["']/gu;
