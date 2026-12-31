import type { REPORT_FAILURE_KINDS } from "./codometer-interface.constants";

// 🏷️ Types

/** One thing a branch created, updated, deleted or moved. */
export interface ChangedItem {
  change: CodometerChangeKind;
  /** Lines changed in the files it owns; a declaration's, in its file. */
  edits: number;
  name: string;
  /** A file in the diff to link to. */
  path: string;
  project: string;
  /** The change type's label. */
  type: string;
}

/** Something a change report could not read or measure. */
export interface ChangeFailure {
  project: string;
  reason: string;
  subject: string;
}

/** Code statistics by language, typed here for codometer.config.ts. */
export interface CodeStatisticsResult {
  css: CssStatistics;
  custom: CustomStatisticResult[];
  folders: number;
  hcl: HclStatistics;
  javascript: JavascriptStatistics;
  json: JsonStatistics;
  jupyter: JupyterStatistics;
  linesOfCode: number;
  markdown: MarkdownStatistics;
  python: PythonStatistics;
  /**
   * Byte-precise total of this target's files, uncompressed.
   *
   * Uses the size analysis with `none` compression, so the headline moves by the byte.
   */
  repositoryBytes: number;
  shell: ShellStatistics;
  sourceFiles: number;
  sql: SqlStatistics;
  toml: TomlStatistics;
  typescript: TypescriptStatistics;
  yaml: YamlStatistics;
}

/** One thing that can happen to an item between two trees. */
export type CodometerChangeKind = "created" | "deleted" | "moved" | "updated";

/** A branch's changed items, and its projects on both sides. */
export interface CodometerChangeReport {
  /** What could not be read or measured, and the project holding it. */
  failures: ChangeFailure[];
  items: ChangedItem[];
  /** The source of each touched project. */
  metrics: ProjectMetrics[];
  /** Compiled output of each project, `bytes` metrics only. */
  sizes: ProjectMetrics[];
  /** Changed files no listed item accounts for. */
  unlisted: string[];
  /** Labels of types a failed file may hold items of. */
  unreadTypes: string[];
}

/** Language a `comment` selector narrows to; JSDoc goes by `kind`. */
export type CodometerCommentLanguage =
  | "css"
  | "hcl"
  | "python"
  | "shell"
  | "sql"
  | "toml"
  | "typescript"
  | "yaml";

/** One run's metrics and failures, each with a stable name. */
export interface CodometerReport {
  /**
   * What the run could not do. Empty on an ordinary run.
   *
   * Lets a consumer tell an unmeasured metric from a zero.
   */
  failures: ReportFailure[];
  targets: ReportTarget[];
}

/** What a breach costs: `fail` gates, `warn` reports, both print alike. */
export type CodometerSeverity = "fail" | "warn";

/** Badge group a counter can render into; `conventions` covers counters. */
export type CodometerStatisticGroup =
  | "conventions"
  | "css"
  | "hcl"
  | "json"
  | "jupyter"
  | "markdown"
  | "python"
  | "repository"
  | "shell"
  | "sql"
  | "toml"
  | "typescript"
  | "yaml";

/** Declaration kind a symbol counter asks for; `function` means non-class callables. */
export type CodometerSymbolKind =
  | "class"
  | "enum"
  | "file"
  | "function"
  | "getter"
  | "interface"
  | "method"
  | "property"
  | "setter"
  | "signature"
  | "type"
  | "variable";

/** Modifier a declaration must carry; matched literally, so `public` misses implicit. */
export type CodometerSymbolModifier =
  | "abstract"
  | "async"
  | "export"
  | "override"
  | "private"
  | "protected"
  | "public"
  | "readonly"
  | "static";

/** What one counter found; `count` means files or declarations. */
export interface CustomStatisticResult {
  color: string;
  count: number;
  group: CodometerStatisticGroup;
  /**
   * Where each measured instance was found, per instance.
   *
   * Unset for a counter that only counts; a `comment` or `tree` selector fills it.
   */
  instances?: CustomStatisticResultInstance[] | undefined;
  label: string;
}

// 🏷️ Types

// What a measurement produces, as opposed to what a configuration asks
// for. This half imports nothing, so the authoring vocabulary can read it
// without the two sides forming a cycle.

/** One measured occurrence a per-instance selector found. */
export interface CustomStatisticResultInstance {
  /** The file, or for a `tree` selector the directory. */
  file: string;
  /** 1-indexed line the measured thing starts on; unset for a directory. */
  line?: number | undefined;
  measured: number;
}

/** What a metric's number counts: bytes, or a unitless count. */
export type MetricUnit = "bytes" | null;

/** One project's report before the branch and after it. */
export interface ProjectMetrics {
  /** Undefined when not measured. */
  after: CodometerReport | undefined;
  /** Undefined for a new project, or with nothing to compare with. */
  before: CodometerReport | undefined;
  /** Whether a size missing from `before` may not be new. */
  isBaselineUnknown?: boolean | undefined;
  project: string;
}

/** Something the run could not do, and what it acted on. */
export interface ReportFailure {
  /** Which part of the run it failed in. */
  kind: ReportFailureKind;
  reason: string;
  /** An input's name for an input failure, a limit's written path for a limit. */
  subject: string;
}

/** A metric's declared limit, and whether the metric cleared it. */
export interface ReportLimit {
  breached: boolean;
  /** Stays `null` when none was written; a renderer falls back to the path. */
  label: null | string;
  severity: CodometerSeverity;
  value: number;
}

/** One measured number, and whatever limits it. */
export interface ReportMetric {
  /**
   * Each measured instance and where it was found, if the metric tracks them.
   *
   * `null` for a metric that only counts.
   */
  instances: CustomStatisticResultInstance[] | null;
  /**
   * Every limit on the metric, in written order.
   *
   * A list, since a `warn` may sit short of a `fail`. Empty, never absent.
   */
  limits: ReportLimit[];
  /**
   * The metric's name: its target's name, then its path.
   *
   * Stable across runs, so a consumer can join one report to the next.
   */
  name: string;
  /** The metric's path within its target, with no target name on the front. */
  path: string;
  /**
   * `bytes` where the value counts bytes, `null` for a plain count.
   *
   * Bytes are raw and decimal: a renderer showing kilobytes divides by 1000.
   */
  unit: MetricUnit;
  value: number;
}

/** One target's metrics, and whether its globs claimed anything at all. */
export interface ReportTarget {
  /**
   * True when the target's globs matched no files.
   *
   * Said outright, since a target matching nothing passes every limit while measuring nothing.
   */
  empty: boolean;
  /** How many files the target's globs claimed. */
  files: number;
  metrics: ReportMetric[];
  name: string;
}

/**
 * Structural statistics specific to CSS stylesheets.
 */
interface CssStatistics {
  atRules: number;
  comments: number;
  customProperties: number;
  declarations: number;
  files: number;
  lines: number;
  mediaQueries: number;
  rules: number;
  selectors: number;
}

/**
 * Statistics specific to HCL, the Terraform configuration language.
 */
interface HclStatistics {
  attributes: number;
  blocks: number;
  comments: number;
  files: number;
  interpolations: number;
  lines: number;
  outputs: number;
  resources: number;
  variables: number;
}

/** Code statistics specific to JavaScript source files. */
interface JavascriptStatistics {
  asyncFunctions: number;
  classes: number;
  commentLines: number;
  comments: number;
  constants: number;
  exported: number;
  externalPackages: number;
  files: number;
  functions: number;
  imports: number;
  methods: number;
  syncFunctions: number;
  testFiles: number;
  todos: number;
}

/** Code statistics specific to JSON, JSONC, and JSONL files. */
interface JsonStatistics {
  arrays: number;
  booleans: number;
  files: number;
  items: number;
  lines: number;
  maxDepth: number;
  nulls: number;
  numbers: number;
  objects: number;
  properties: number;
  strings: number;
  totalNodes: number;
}

/** Jupyter notebook statistics, from JSON, Python cell and markdown analyzers. */
interface JupyterStatistics {
  cells: number;
  classes: number;
  codeBlocks: number;
  codeCells: number;
  codeLines: number;
  decorators: number;
  executedCells: number;
  files: number;
  functions: number;
  headings: number;
  images: number;
  imports: number;
  links: number;
  markdownCells: number;
  markdownLines: number;
  maxDepth: number;
  outputs: number;
  properties: number;
  rawCells: number;
  totalNodes: number;
}

/** Structural statistics specific to markdown documents. */
interface MarkdownStatistics {
  blockQuotes: number;
  codeBlocks: number;
  files: number;
  headingLevel1: number;
  headingLevel2: number;
  headingLevel3: number;
  headingLevel4: number;
  headingLevel5: number;
  headingLevel6: number;
  images: number;
  inlineCode: number;
  lines: number;
  links: number;
  listItems: number;
  lists: number;
  paragraphs: number;
  tableRows: number;
  tables: number;
  taskListItems: number;
  thematicBreaks: number;
}

/** Code statistics specific to Python source files. */
interface PythonStatistics {
  classes: number;
  commentLines: number;
  comments: number;
  constants: number;
  decorators: number;
  docstringLines: number;
  docstrings: number;
  files: number;
  functions: number;
  imports: number;
  lines: number;
  protocols: number;
}

/** Input or limit: which run part failed; neither is a breach. */
type ReportFailureKind = (typeof REPORT_FAILURE_KINDS)[number];

/** Shell script statistics, counted by pattern rather than a parser. */
interface ShellStatistics {
  commentLines: number;
  comments: number;
  conditionals: number;
  exports: number;
  files: number;
  functions: number;
  lines: number;
  loops: number;
  pipelines: number;
  shebangs: number;
  variables: number;
}

/**
 * Statistics specific to SQL scripts.
 */
interface SqlStatistics {
  comments: number;
  commonTableExpressions: number;
  creates: number;
  deletes: number;
  files: number;
  inserts: number;
  joins: number;
  lines: number;
  selects: number;
  statements: number;
  updates: number;
}

/**
 * Structural statistics specific to TOML documents.
 */
interface TomlStatistics {
  arrays: number;
  arrayTables: number;
  comments: number;
  files: number;
  keys: number;
  lines: number;
  tables: number;
}
// 🏷️ Types

/** Code statistics specific to TypeScript source files. */
interface TypescriptStatistics {
  decorators: number;
  docComments: number;
  enums: number;
  files: number;
  genericDeclarations: number;
  interfaces: number;
}

/** YAML document statistics; documents count apart from files. */
interface YamlStatistics {
  aliases: number;
  anchors: number;
  comments: number;
  documents: number;
  files: number;
  keys: number;
  lines: number;
  mappings: number;
  maxDepth: number;
  scalars: number;
  sequences: number;
}
