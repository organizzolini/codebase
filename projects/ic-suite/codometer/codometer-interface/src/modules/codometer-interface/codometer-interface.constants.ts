// 🚨 Errors

/** Raised when an explicitly named configuration file does not exist. */
export class ConfigurationFileNotFoundError extends Error {
  constructor(filePath: string) {
    super(`Configuration file not found: ${filePath}`);
    this.name = "ConfigurationFileNotFoundError";
  }
}

/**
 * Raised when a configuration does not satisfy the schema.
 *
 * Written out rather than letting a `ZodError` reach a caller, whose own
 * message is the JSON dump of its issue list — a wall of `invalid_value`
 * objects where a sentence saying what to write would do.
 */
export class InvalidConfigurationError extends Error {
  constructor(
    /** What is wrong, without the file's name. */
    readonly issues: string,
    file?: { cause: unknown; path: string },
  ) {
    const named = file === undefined ? "" : ` "${file.path}"`;

    super(
      `Cannot read the codometer configuration${named}.\n${issues}`,
      file && { cause: file.cause },
    );
    this.name = "InvalidConfigurationError";
  }
}

/**
 * Raised when a limit's value cannot be read as a number of anything.
 *
 * Loud rather than lenient: zero gates every metric at nothing, and ignoring it gates nothing at all.
 */
export class InvalidLimitValueError extends Error {
  constructor(metric: string, value: string) {
    super(
      `Cannot read the limit on "${metric}" from "${value}". Write a number, or a string carrying a decimal unit — "8 KB" is 8000 bytes and "1 MB" is 1000000. The trailing "b" is required, so "8 K" is not a size.`,
    );
    this.name = "InvalidLimitValueError";
  }
}
import type {
  CodeStatisticsResult,
  CodometerCommentLanguage,
  CodometerSeverity,
  CodometerStatisticGroup,
  CodometerSymbolKind,
  CodometerSymbolModifier,
} from "./codometer-interface.types";

/** Raised when the configuration path points to an unsupported file type. */
export class UnknownConfigurationFileTypeError extends Error {
  constructor(filePath: string) {
    super(`Unsupported configuration file type: ${filePath}`);
    this.name = "UnknownConfigurationFileTypeError";
  }
}

// 🔐 Private Constants

// 🔑 Public Constants

/** Badge groups a counter renders into; misspellings fail the configuration. */
export const CODOMETER_STATISTIC_GROUPS = [
  "conventions",
  "css",
  "hcl",
  "json",
  "jupyter",
  "markdown",
  "python",
  "repository",
  "shell",
  "sql",
  "toml",
  "typescript",
  "yaml",
] as const satisfies readonly CodometerStatisticGroup[];

/** Languages a `comment` selector may narrow itself to. */
export const CODOMETER_COMMENT_LANGUAGES = [
  "css",
  "hcl",
  "python",
  "shell",
  "sql",
  "toml",
  "typescript",
  "yaml",
] as const satisfies readonly CodometerCommentLanguage[];

/** Run parts a report failure names; writers and readers share it. */
export const REPORT_FAILURE_KINDS = ["input", "limit"] as const;

/** Severities a limit may declare for the breach it would report. */
export const CODOMETER_SEVERITIES = [
  "fail",
  "warn",
] as const satisfies readonly CodometerSeverity[];

/** Declaration kinds a symbol counter, or a `comment` selector, may ask for. */
export const CODOMETER_SYMBOL_KINDS = [
  "class",
  "enum",
  "file",
  "function",
  "getter",
  "interface",
  "method",
  "property",
  "setter",
  "signature",
  "type",
  "variable",
] as const satisfies readonly CodometerSymbolKind[];

/** Modifiers a symbol counter may require of a declaration. */
export const CODOMETER_SYMBOL_MODIFIERS = [
  "abstract",
  "async",
  "export",
  "override",
  "private",
  "protected",
  "public",
  "readonly",
  "static",
] as const satisfies readonly CodometerSymbolModifier[];

/** Statistics of a run that measured no language: zero, not `undefined`. */
export const EMPTY_CODE_STATISTICS_RESULT: CodeStatisticsResult = {
  css: {
    atRules: 0,
    comments: 0,
    customProperties: 0,
    declarations: 0,
    files: 0,
    lines: 0,
    mediaQueries: 0,
    rules: 0,
    selectors: 0,
  },
  custom: [],
  folders: 0,
  hcl: {
    attributes: 0,
    blocks: 0,
    comments: 0,
    files: 0,
    interpolations: 0,
    lines: 0,
    outputs: 0,
    resources: 0,
    variables: 0,
  },
  javascript: {
    asyncFunctions: 0,
    classes: 0,
    commentLines: 0,
    comments: 0,
    constants: 0,
    exported: 0,
    externalPackages: 0,
    files: 0,
    functions: 0,
    imports: 0,
    methods: 0,
    syncFunctions: 0,
    testFiles: 0,
    todos: 0,
  },
  json: {
    arrays: 0,
    booleans: 0,
    files: 0,
    items: 0,
    lines: 0,
    maxDepth: 0,
    nulls: 0,
    numbers: 0,
    objects: 0,
    properties: 0,
    strings: 0,
    totalNodes: 0,
  },
  jupyter: {
    cells: 0,
    classes: 0,
    codeBlocks: 0,
    codeCells: 0,
    codeLines: 0,
    decorators: 0,
    executedCells: 0,
    files: 0,
    functions: 0,
    headings: 0,
    images: 0,
    imports: 0,
    links: 0,
    markdownCells: 0,
    markdownLines: 0,
    maxDepth: 0,
    outputs: 0,
    properties: 0,
    rawCells: 0,
    totalNodes: 0,
  },
  linesOfCode: 0,
  markdown: {
    blockQuotes: 0,
    codeBlocks: 0,
    files: 0,
    headingLevel1: 0,
    headingLevel2: 0,
    headingLevel3: 0,
    headingLevel4: 0,
    headingLevel5: 0,
    headingLevel6: 0,
    images: 0,
    inlineCode: 0,
    lines: 0,
    links: 0,
    listItems: 0,
    lists: 0,
    paragraphs: 0,
    tableRows: 0,
    tables: 0,
    taskListItems: 0,
    thematicBreaks: 0,
  },
  python: {
    classes: 0,
    commentLines: 0,
    comments: 0,
    constants: 0,
    decorators: 0,
    docstringLines: 0,
    docstrings: 0,
    files: 0,
    functions: 0,
    imports: 0,
    lines: 0,
    protocols: 0,
  },
  repositoryBytes: 0,
  shell: {
    commentLines: 0,
    comments: 0,
    conditionals: 0,
    exports: 0,
    files: 0,
    functions: 0,
    lines: 0,
    loops: 0,
    pipelines: 0,
    shebangs: 0,
    variables: 0,
  },
  sourceFiles: 0,
  sql: {
    comments: 0,
    commonTableExpressions: 0,
    creates: 0,
    deletes: 0,
    files: 0,
    inserts: 0,
    joins: 0,
    lines: 0,
    selects: 0,
    statements: 0,
    updates: 0,
  },
  toml: {
    arrays: 0,
    arrayTables: 0,
    comments: 0,
    files: 0,
    keys: 0,
    lines: 0,
    tables: 0,
  },
  typescript: {
    decorators: 0,
    docComments: 0,
    enums: 0,
    files: 0,
    genericDeclarations: 0,
    interfaces: 0,
  },
  yaml: {
    aliases: 0,
    anchors: 0,
    comments: 0,
    documents: 0,
    files: 0,
    keys: 0,
    lines: 0,
    mappings: 0,
    maxDepth: 0,
    scalars: 0,
    sequences: 0,
  },
};

/**
 * Raised when a run names no configuration path.
 *
 * Codometer never searches for a configuration or assumes one, so the path is
 * always the caller's to supply; the message names the surface that failed to
 * supply it, such as the `--config` flag.
 */
export class ConfigurationPathRequiredError extends Error {
  constructor(surface: string) {
    super(
      `${surface} is required: codometer never searches for or assumes a configuration file. Pass the path to a codometer configuration file, such as codometer.config.ts.`,
    );
    this.name = "ConfigurationPathRequiredError";
  }
}
