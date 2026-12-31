// 🔐 Private Constants

// 🔑 Public Constants

/** A bare specifier that built code imports, and its package name. */
export const BARE_IMPORT =
  /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)["'](?<name>(?:@[\w.-]+\/)?\w[\w.-]*)(?:\/[^"'\s]*)?["']/g;
