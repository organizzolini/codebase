// 🏷️ Types

import type { ResolvedCodependixBoundariesConfiguration } from "./configuration-boundaries.types";
import type {
  CodependixConfigurationOverrides,
  CodependixExportTarget,
  CodependixGraphType,
  CodependixJsonOutput,
  CodependixNestjsRootModule,
  CodependixProjectConfiguration,
  CodependixProjectDetection,
  CodependixWorkspaceConfiguration,
} from "@codependix/interface";

/** `--projects` and `--tags` as captured: comma-separated, split later. */
export interface CodependixSelectionArguments {
  /** `false` for `--no-dependencies` — see `ResolvedCodependixSelection`. */
  dependencies?: boolean | undefined;
  projects?: string | undefined;
  tags?: string | undefined;
}

/** A project, and the patterns that may exclude it. */
export interface ExcludedProjectArguments extends Pick<
  ProjectSelectionArguments,
  "projectName" | "projectRoot"
> {
  configuration: Pick<ResolvedCodependixConfiguration, "exclude">;
}

/** Arguments accepted when loading a configuration file. */
export interface LoadConfigurationArguments {
  /** The main configuration file, resolved against the cwd alone. */
  configurationPath: string;
  /** Strict per-field CLI overrides, applied after the file is resolved. */
  overrides?: CodependixConfigurationOverrides | undefined;
  /** Command-line project selection, unparsed — see `CodependixSelectionArguments`. */
  selection?: CodependixSelectionArguments | undefined;
}

/** Arguments accepted when loading one project's own configuration file. */
export interface LoadProjectConfigurationArguments {
  /** Where the file sits, relative to `projectRoot`; no other name is tried. */
  projectConfigurationPath: string;
  /** The project's root, absolute or resolved against the process cwd. */
  projectRoot: string;
}

/** Arguments accepted when resolving one project's export configuration. */
export interface ProjectSelectionArguments {
  configuration: ResolvedCodependixConfiguration;
  projectName: string;
  /**
   * The project's root, relative to the workspace. Optional for a caller that
   * knows the project only by name.
   */
  projectRoot?: string | undefined;
  /**
   * The project's own Nx tags, for matching `--tags`. Optional, as `projectRoot` is.
   */
  projectTags?: string[] | undefined;
}

/** Configuration with defaults applied; per-project state lives elsewhere. */
export interface ResolvedCodependixConfiguration {
  boundaries: ResolvedCodependixBoundariesConfiguration;
  /** The line under the heading codependix adds to a Markdown file. */
  description: string;
  exclude: string[];
  include: string[];
  /** The root module of each NestJS application, keyed by Nx project name. */
  nestjsRootModules: Record<string, CodependixNestjsRootModule>;
  /** Folder of each project holding its NestJS modules, if named. */
  nestjsSourceFolder: string | undefined;
  /** Where each project's own configuration file sits, relative to its root. */
  projectConfigurationPath: string;
  /** Whether files make a project a NestJS or Python one, or tags alone. */
  projectDetection: CodependixProjectDetection;
  /** A project graph to read instead of the working directory's, if named. */
  projectGraph: string | undefined;
  /** Where each project's TypeScript configuration sits, relative to its root. */
  projectTsconfigPath: string;
  /**
   * What `--projects` and `--tags` named, resolved. Carried here so every
   * consumer of the configuration sees the same selection.
   */
  selection: ResolvedCodependixSelection;
  workspace: CodependixWorkspaceConfiguration;
}

/** A graph type's export configuration with every default applied. */
export interface ResolvedCodependixGraphOutput {
  json: ResolvedCodependixJsonOutput | undefined;
  markdown: ResolvedCodependixMarkdownOutput | undefined;
  target: CodependixExportTarget;
}

/** JSON output destination, unresolved beyond what `CodependixJsonOutput` is. */
export type ResolvedCodependixJsonOutput = CodependixJsonOutput;

/** Markdown output destination with its path defaulted. */
export interface ResolvedCodependixMarkdownOutput {
  anchor: string | undefined;
  path: string;
}

/** Project selection; empty means no selection, not one matching nothing. */
export interface ResolvedCodependixSelection {
  /**
   * Whether graphs build over the selected projects' dependency closure, or
   * over them alone. Only selected projects are judged; dependencies get notes.
   */
  dependencies: boolean;
  /** Globs matched against a project's name or its workspace-relative root. */
  projects: string[];
  /** Nx tags, matched exactly against a project's own. */
  tags: string[];
}

/** Arguments for resolving one project's export configuration. */
export interface ResolveForProjectArguments extends ProjectSelectionArguments {
  graphType: CodependixGraphType;
  /**
   * The project's own loaded `codependix.config.ts`, or `undefined` when it has
   * none. Read as-is, never merged; no file means `target: "none"`.
   */
  projectConfiguration: CodependixProjectConfiguration | undefined;
}

/** One selection entry, under a configuration selecting it alone. */
export interface SelectionProbe {
  readonly configuration: ResolvedCodependixConfiguration;
  readonly entry: string;
  readonly kind: "projects" | "tags";
}
