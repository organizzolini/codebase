import ts from "typescript";

// 🔐 Private Constants

// 🔑 Public Constants

/** Parsing per extension; JSX is read everywhere, as bundlers do. */
export const TYPESCRIPT_SCRIPT_KINDS: ReadonlyMap<string, ts.ScriptKind> =
  new Map([
    [".cjs", ts.ScriptKind.JS],
    [".cts", ts.ScriptKind.TS],
    [".js", ts.ScriptKind.JS],
    [".jsx", ts.ScriptKind.JSX],
    [".mjs", ts.ScriptKind.JS],
    [".mts", ts.ScriptKind.TS],
    [".ts", ts.ScriptKind.TS],
    [".tsx", ts.ScriptKind.TSX],
  ]);

/** Declarations with quotable names; a quoted name is an identifier. */
export const QUOTABLE_NAME_OWNER_KINDS: ReadonlySet<ts.SyntaxKind> = new Set([
  ts.SyntaxKind.EnumMember,
  ts.SyntaxKind.GetAccessor,
  ts.SyntaxKind.MethodDeclaration,
  ts.SyntaxKind.MethodSignature,
  ts.SyntaxKind.PropertyAssignment,
  ts.SyntaxKind.PropertyDeclaration,
  ts.SyntaxKind.PropertySignature,
  ts.SyntaxKind.SetAccessor,
]);

/** Every reserved or contextual keyword, lowercased, read from the compiler. */
export const TYPESCRIPT_KEYWORDS: string[] = [
  ...new Set(
    Object.values(ts.SyntaxKind).filter(
      (kind): kind is ts.SyntaxKind =>
        typeof kind === "number" &&
        kind >= ts.SyntaxKind.FirstKeyword &&
        kind <= ts.SyntaxKind.LastKeyword,
    ),
  ),
]
  .map((kind) => ts.tokenToString(kind))
  .filter((keyword): keyword is string => keyword !== undefined)
  .reduce<string[]>((sorted, keyword) => {
    // Inserted in order rather than sorted afterwards: `toSorted` needs a
    // library newer than every project that typechecks this file reads.
    const index = sorted.findIndex((existing) => existing > keyword);
    sorted.splice(index === -1 ? sorted.length : index, 0, keyword);
    return sorted;
  }, []);
