// 🔐 Private Constants

// 🔑 Public Constants

/** Every import declaration, TypeScript's `import =` included. */
export const IMPORT_SELECTOR = "ImportDeclaration, TSImportEqualsDeclaration";

/** A file with syntax errors, naming it and its first one. */
export class SyntaxParseError extends Error {
  constructor(filePath: string, cause: unknown) {
    super(`${filePath}: ${String(cause)}`, { cause });
    this.name = "SyntaxParseError";
  }
}
