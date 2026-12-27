// 🏷️ Types

/** Result of comparing a Markdown file's anchor against freshly built content. */
export interface AnchorCheckResult {
  /** The content the anchor currently holds. */
  readonly currentContent: string;
  /** The content a fresh run would produce. */
  readonly freshContent: string;
  /** Whether the anchor already holds the fresh content. */
  readonly isCurrent: boolean;
}

/** Rules per graph level, field by field; `Partial<Record>` rejects unset. */
export interface CodependixBoundariesConfiguration {
  fileImports?: CodependixFileImportsBoundariesConfiguration | undefined;
  nestjsModules?: CodependixBoundaryRule[] | undefined;
  nxProjects?: CodependixBoundaryRule[] | undefined;
}

/** `forbid`: edges `from` to `to`. `allow`: edges `from` to anything else. */
export interface CodependixBoundaryAccessRule {
  /**
   * Narrows which edges the rule judges, rather than which nodes it selects.
   *
   * Left unset, the rule judges every edge between the nodes it selects.
   */
  edges?: CodependixBoundaryEdgeSelector | undefined;
  /** Selects the nodes the edge leaves. */
  from: CodependixBoundarySelector;
  kind: "allow" | "forbid";
  /**
   * Why the rule exists, appended to the generated sentence. Never substituted,
   * so the rule and both its ends always appear in the report.
   */
  message?: string | undefined;
  /** How the rule is named in a report, and in whatever asks about it. */
  name: string;
  /** Selects the nodes the edge arrives at. */
  to: CodependixBoundarySelector;
}

/** Forbids a cycle among selected nodes; file level has `no-circular`. */
export interface CodependixBoundaryAcyclicRule {
  kind: "acyclic";
  /** Why the rule exists, appended to the generated sentence. */
  message?: string | undefined;
  /** How the rule is named in a report, and in whatever asks about it. */
  name: string;
  /**
   * Selects the nodes the rule covers; every node by default. A cycle is
   * reported only when all its nodes are selected.
   */
  nodes?: CodependixBoundarySelector | undefined;
}

/** Narrows judged edges; only the Nx level needs it. */
export interface CodependixBoundaryEdgeSelector {
  /**
   * Judge only implicit (`true`) or only explicit (`false`) edges; unset judges
   * both. Only the Nx level has implicit edges.
   */
  implicit?: boolean | undefined;
}

/** One declared rule, of either kind. */
export type CodependixBoundaryRule =
  | CodependixBoundaryAccessRule
  | CodependixBoundaryAcyclicRule;

/** Globs per field; an empty selector is refused, not universal. */
export interface CodependixBoundarySelector {
  /** Globs matched against the node's identifier. */
  id?: string[] | undefined;
  /** Globs matched against the node's path, where its level carries one. */
  path?: string[] | undefined;
  /** Globs matched against the Nx project the node belongs to. */
  project?: string[] | undefined;
  /** Globs matched against the node's Nx tags; one tag matching is enough. */
  tags?: string[] | undefined;
}

/** Authored `codependix.config.ts`; every field optional, and none writes nothing. */
export interface CodependixConfiguration {
  /**
   * Rules every built graph is judged against, keyed by graph level. A violation
   * fails the run; it is never written to an export.
   */
  boundaries?: CodependixBoundariesConfiguration | undefined;
  /**
   * The line codependix writes under the heading it adds to a Markdown file.
   * Names `codependix measure --write` when unset.
   */
  description?: string | undefined;
  /** Project names or roots whose modules and files are never read, as globs. */
  exclude?: string[] | undefined;
  /** Project names or roots participating in graph export, as globs. */
  include?: string[] | undefined;
  /**
   * How `nestjsModules` finds each application's container. A project not
   * named here is treated as a library.
   */
  nestjsModules?: CodependixNestjsModulesConfiguration | undefined;
  /**
   * Where each project's own configuration file sits, relative to its root.
   * Required: nothing is searched for.
   */
  projectConfigurationPath: string;
  /** What makes a project a NestJS or Python one. `contents` when omitted. */
  projectDetection?: CodependixProjectDetection | undefined;
  /**
   * Path, relative to the workspace root, of an `nx graph --file` JSON to read
   * instead of resolving the working directory's graph.
   */
  projectGraph?: string | undefined;
  /**
   * Where each project's TypeScript configuration file sits, relative to its
   * root. Required: nothing is searched for.
   */
  projectTsconfigPath: string;
  /**
   * Export configuration for the Workspace Graph, exported once for the whole
   * repository. Unaffected by `include`; a `--projects`/`--tags` run never writes or checks it.
   */
  workspace?: CodependixWorkspaceConfiguration | undefined;
}

/** Per-field CLI overrides; only fields the file already declared. */
export interface CodependixConfigurationOverrides {
  /** Overrides `exclude` for this run. */
  exclude?: string[] | undefined;
  /** Overrides `include` for this run. */
  include?: string[] | undefined;
}

/** Where a graph type's export lands; named explicitly, not inferred. */
export type CodependixExportTarget = "both" | "json" | "markdown" | "none";

/** `boundaries.fileImports` rules by language, shared by both shapes. */
export interface CodependixFileImportsBoundariesConfiguration {
  python?: CodependixBoundaryRule[] | undefined;
  typescript?: CodependixBoundaryRule[] | undefined;
}

/** How one graph type's export is configured for a project. */
export interface CodependixGraphOutput {
  json?: CodependixJsonOutput | undefined;
  markdown?: CodependixMarkdownOutput | undefined;
  target?: CodependixExportTarget | undefined;
}

/** A level of dependency graph codependix can build. */
export type CodependixGraphType =
  | "fileImports"
  | "nestjsModules"
  | "nxProjects";

/** Where a graph's JSON export is written. */
export interface CodependixJsonOutput {
  path: string;
}

/** How the NestJS module graph finds the applications it explores. */
export interface CodependixNestjsModulesConfiguration {
  /**
   * The root module of each NestJS application, keyed by Nx project name.
   * A NestJS project not named here is a library.
   */
  rootModules?: Record<string, CodependixNestjsRootModule> | undefined;
  /**
   * Folder of each project whose modules are read. `src` when omitted, or the
   * whole project where it has no `src`.
   */
  sourceFolder?: string | undefined;
}

/** Where one NestJS application's root module lives. */
export interface CodependixNestjsRootModule {
  /** Name of the class the file exports. */
  export: string;
  /** Path of the root module file, relative to the project root. */
  file: string;
}

/** A project's exports by graph type; `Partial<Record>` would reject unset. */
export interface CodependixProjectConfiguration {
  fileImports?: CodependixGraphOutput | undefined;
  nestjsModules?: CodependixGraphOutput | undefined;
  nxProjects?: CodependixGraphOutput | undefined;
}

/**
 * How a project is known to be a NestJS or Python one: by its files, or by its Nx tags alone. The tags always count.
 */
export type CodependixProjectDetection = "contents" | "tags";

/** What delivery does to a destination: `check` or `write`. */
export type CodependixRunMode = "check" | "write";

/** Workspace Graph exports, by graph type, each spanning all projects. */
export interface CodependixWorkspaceConfiguration {
  fileImports?: CodependixGraphOutput | undefined;
  nestjsModules?: CodependixGraphOutput | undefined;
  nxProjects?: CodependixGraphOutput | undefined;
}

/** One graph pass's outcomes: finished projects, and early failures. */
export interface GraphRunOutcome {
  failures: ProjectRunFailure[];
  results: ProjectRunResult[];
}

/** Section heading auto-created when an anchored destination is missing. */
export interface MarkdownSectionArguments {
  introLine: string;
  /**
   * The `### <subheading>` above the anchor block; `undefined` for the
   * workspace README, whose anchor sits directly under its heading.
   */
  subheading: string | undefined;
}

/** Command-line options `codependix` accepts. */
export interface MeasureCommandOptions {
  /**
   * The findings `--check` gates, unparsed. `true` (a bare flag) is refused,
   * not read as a shorthand; see `ConfigurationService.selectMode`.
   */
  check?: string | true | undefined;
  config?: string | undefined;
  /**
   * Whether `--projects`/`--tags` also build their dependency closure; `false`
   * for `--no-dependencies`. Inert without a selection.
   */
  dependencies?: boolean | undefined;
  directory?: string | undefined;
  /** Overrides `exclude` for this run. Refused when never configured. */
  exclude?: string[] | undefined;
  /**
   * Builds, checks, and writes the `fileImports` graph type for this run.
   * Unset leaves it enabled.
   */
  fileImports?: boolean | undefined;
  /**
   * What `--format` prints to standard output, unparsed. Defaults to
   * `"markdown"`, a fixed constant rather than a configured field.
   */
  format?: string | undefined;
  /** Overrides `include` for this run. Refused when never configured. */
  include?: string[] | undefined;
  /**
   * Writes every active graph type's data, combined into one JSON file at
   * this path, keyed by graph type name.
   */
  jsonOutput?: string | undefined;
  /**
   * Writes every active graph type's rendered diagram into one Markdown file
   * at this path, each as an anchor-spliced section.
   */
  markdownOutput?: string | undefined;
  /** Builds, checks, and writes the `nestjsModules` graph type for this run. */
  nestjsModules?: boolean | undefined;
  /** Builds, checks, and writes the `nxProjects` graph type for this run. */
  nxProjects?: boolean | undefined;
  /**
   * Projects to select instead of those `include` selects, unparsed.
   *
   * Comma-separated globs matched against a project's name or its
   * workspace-relative root.
   */
  projects?: string | undefined;
  /** Nx tags to select by instead of `include`, unparsed. */
  tags?: string | undefined;
  write?: boolean | undefined;
}

/** Command-line options `codependix path` accepts. */
export interface PathCommandOptions {
  config?: string | undefined;
  directory?: string | undefined;
  exclude?: string[] | undefined;
  fileImports?: boolean | undefined;
  format?: string | undefined;
  include?: string[] | undefined;
  nestjsModules?: boolean | undefined;
  nxProjects?: boolean | undefined;
  projects?: string | undefined;
  tags?: string | undefined;
}

/** Missing anchor, or a NestJS container that will not boot. */
export interface ProjectRunFailure {
  error: string;
  projectName: string;
}

/** One project's outcome after its configured destinations were resolved. */
export interface ProjectRunResult {
  isCurrent: boolean;
  projectName: string;
  staleExports: StaleExport[];
  stalePaths: string[];
}

/** What the run does with built graphs; flags are independent. */
export interface RunMode {
  readonly checksBoundaries: boolean;
  readonly checksReports: boolean;
  readonly writes: boolean;
}

/** Requested run settings, and every complaint about them. */
export interface RunModeSelection {
  readonly errors: readonly string[];
  readonly mode: RunMode;
}

/** Why a run was refused: the input at fault and its reasons. */
export interface RunRejection {
  readonly kind: "command-line" | "configuration";
  readonly reasons: readonly string[];
}

/** One destination that no longer holds what a fresh export would produce. */
export interface StaleExport {
  /** The anchor name if the destination is an anchored Markdown block, or undefined. */
  readonly anchor?: string | undefined;
  /** What differs between the current destination and the fresh export: "graph" or "formatting". */
  readonly difference: StaleExportDifference;
  /** The relative destination path (e.g. "README.md", "codependix-nx-graph.json"). */
  readonly path: string;
}

/** What differs between the current destination and the fresh export. */
export type StaleExportDifference = "formatting" | "graph";

/** Markdown export; with `anchor`, spliced into that block of `path`. */
interface CodependixMarkdownOutput {
  anchor?: string | undefined;
  path?: string | undefined;
}
