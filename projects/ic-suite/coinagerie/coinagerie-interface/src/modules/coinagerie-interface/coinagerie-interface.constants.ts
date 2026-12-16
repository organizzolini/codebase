import type { MalformedGlossaryLocation } from "./coinagerie-interface.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The toolchain's mark, used in its heading and its log lines. */
export const COINAGERIE_EMOJI = "🪙";

/** The comment that opens a markdown glossary block. */
export const COINAGERIE_START_ANCHOR = "<!-- coinagerie:start -->";

/** The comment that closes a markdown glossary block. */
export const COINAGERIE_END_ANCHOR = "<!-- coinagerie:end -->";

/** The heading every markdown glossary block opens with. */
export const COINAGERIE_HEADING = `## ${COINAGERIE_EMOJI} Coinagerie`;

/** Lowercased CSS at-rules and global values; multi-word ones omitted. */
export const CSS_KEYWORDS: string[] = [
  "and",
  "charset",
  "container",
  "document",
  "import",
  "important",
  "inherit",
  "initial",
  "keyframes",
  "layer",
  "media",
  "namespace",
  "not",
  "only",
  "or",
  "page",
  "property",
  "revert",
  "scope",
  "starting",
  "supports",
  "unset",
];

/** HCL's own keywords, lowercased. `resource` and `variable` are not reserved. */
export const HCL_KEYWORDS: string[] = [
  "else",
  "endfor",
  "endif",
  "false",
  "for",
  "if",
  "in",
  "null",
  "true",
];

/** JSON literal words, lowercased. Spreading into `exclude.words` excludes nothing extra. */
export const JSON_KEYWORDS: string[] = ["false", "null", "true"];

/** Python hard keywords and literals, lowercased. Soft keywords excluded. */
export const PYTHON_KEYWORDS: string[] = [
  "and",
  "as",
  "assert",
  "async",
  "await",
  "break",
  "class",
  "continue",
  "def",
  "del",
  "elif",
  "else",
  "except",
  "false",
  "finally",
  "for",
  "from",
  "global",
  "if",
  "import",
  "in",
  "is",
  "lambda",
  "none",
  "nonlocal",
  "not",
  "or",
  "pass",
  "raise",
  "return",
  "true",
  "try",
  "while",
  "with",
  "yield",
];

/** POSIX shell and Bash reserved words and builtins, lowercased. */
export const SHELL_KEYWORDS: string[] = [
  "alias",
  "break",
  "builtin",
  "case",
  "cd",
  "command",
  "continue",
  "declare",
  "do",
  "done",
  "echo",
  "elif",
  "else",
  "esac",
  "eval",
  "exec",
  "exit",
  "export",
  "false",
  "fc",
  "fg",
  "fi",
  "for",
  "function",
  "getopts",
  "hash",
  "if",
  "in",
  "jobs",
  "kill",
  "let",
  "local",
  "popd",
  "printf",
  "pushd",
  "pwd",
  "read",
  "readonly",
  "return",
  "select",
  "set",
  "shift",
  "shopt",
  "source",
  "test",
  "then",
  "time",
  "times",
  "trap",
  "true",
  "type",
  "typeset",
  "ulimit",
  "umask",
  "unalias",
  "unset",
  "until",
  "wait",
  "while",
];

/** Standard SQL and common dialect reserved words, lowercased. */
export const SQL_KEYWORDS: string[] = [
  "add",
  "all",
  "alter",
  "and",
  "any",
  "as",
  "asc",
  "authorization",
  "begin",
  "between",
  "by",
  "case",
  "cast",
  "check",
  "column",
  "commit",
  "constraint",
  "create",
  "cross",
  "current",
  "cursor",
  "database",
  "declare",
  "default",
  "delete",
  "desc",
  "distinct",
  "drop",
  "else",
  "elsif",
  "end",
  "except",
  "exists",
  "fetch",
  "for",
  "foreign",
  "from",
  "full",
  "function",
  "grant",
  "group",
  "having",
  "if",
  "in",
  "index",
  "inner",
  "insert",
  "intersect",
  "into",
  "is",
  "join",
  "key",
  "language",
  "left",
  "like",
  "limit",
  "loop",
  "materialized",
  "not",
  "null",
  "offset",
  "on",
  "or",
  "order",
  "outer",
  "primary",
  "procedure",
  "references",
  "return",
  "returns",
  "revoke",
  "right",
  "rollback",
  "row",
  "rows",
  "schema",
  "select",
  "set",
  "table",
  "then",
  "to",
  "transaction",
  "trigger",
  "truncate",
  "union",
  "unique",
  "update",
  "using",
  "values",
  "view",
  "when",
  "where",
  "while",
  "with",
];

/** TOML literal words, lowercased. Spreading into `exclude.words` excludes nothing extra. */
export const TOML_KEYWORDS: string[] = ["false", "inf", "nan", "true"];

/** TypeScript keywords, lowercased, checked against the compiler by the test. */
export const TYPESCRIPT_KEYWORDS: string[] = [
  "abstract",
  "accessor",
  "any",
  "as",
  "assert",
  "asserts",
  "async",
  "await",
  "bigint",
  "boolean",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "constructor",
  "continue",
  "debugger",
  "declare",
  "default",
  "defer",
  "delete",
  "do",
  "else",
  "enum",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "from",
  "function",
  "get",
  "global",
  "if",
  "implements",
  "import",
  "in",
  "infer",
  "instanceof",
  "interface",
  "intrinsic",
  "is",
  "keyof",
  "let",
  "module",
  "namespace",
  "never",
  "new",
  "null",
  "number",
  "object",
  "of",
  "out",
  "override",
  "package",
  "private",
  "protected",
  "public",
  "readonly",
  "require",
  "return",
  "satisfies",
  "set",
  "static",
  "string",
  "super",
  "switch",
  "symbol",
  "this",
  "throw",
  "true",
  "try",
  "type",
  "typeof",
  "undefined",
  "unique",
  "unknown",
  "using",
  "var",
  "void",
  "while",
  "with",
  "yield",
];

/** YAML literal words, lowercased. Spreading into `exclude.words` excludes nothing extra. */
export const YAML_KEYWORDS: string[] = ["false", "null", "true"];

// 🚨 Errors

/** Raised when an explicitly named configuration file does not exist. */
export class ConfigurationFileNotFoundError extends Error {
  constructor(filePath: string) {
    super(`Configuration file not found: ${filePath}`);
    this.name = "ConfigurationFileNotFoundError";
  }
}

/**
 * Raised when a run names no configuration path.
 *
 * Coinagerie never searches for a configuration or assumes one, so the path is
 * the caller's to supply; the message names the surface that left it out.
 */
export class ConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `${surface} is required: coinagerie never searches for or assumes a configuration file. Pass the path to a coinagerie configuration file, such as coinagerie.config.ts.`,
    );
    this.name = "ConfigurationPathRequiredError";
  }
}

/**
 * Raised when a configuration file cannot be loaded or does not satisfy the
 * schema, naming the file so the fault can be found in it.
 */
export class InvalidConfigurationError extends Error {
  constructor(filePath: string, reason: string) {
    super(
      `Cannot read the coinagerie configuration at ${filePath}.\n${reason}`,
    );
    this.name = "InvalidConfigurationError";
  }
}

/**
 * Raised when a glossary destination cannot be fully parsed.
 *
 * Fatal on purpose: a word dropped by a lenient parser reads as stale, and
 * writing the glossary back would then delete its hand-written definition.
 */
export class MalformedGlossaryError extends Error {
  constructor(location: MalformedGlossaryLocation) {
    const where =
      location.line === undefined
        ? location.path
        : `${location.path}:${location.line}`;

    super(`Cannot parse the glossary at ${where}: ${location.reason}`);
    this.name = "MalformedGlossaryError";
  }
}
