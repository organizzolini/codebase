// 🏷️ Types

import type {
  CallidescopeConfiguration,
  CallidescopeLimits,
  CallidescopeReactLimits,
  RenderMarkdownOutput,
  WriteMarkdownOutput,
} from "@callidescope/interface";

/** Limits a flag overrode; absent members were not supplied. */
export interface CallidescopeLimitOverrides extends CallidescopeReactLimits {
  maximumCallableBreadth?: number | undefined;
  maximumCallableDepth?: number | undefined;
}

/** Arguments for asking whether one project has a configuration of its own. */
export interface HasProjectConfigurationArguments extends ProjectConfigurationLocation {
  readonly project: string;
}

/** Arguments accepted by the configuration loader. */
export interface LoadConfigurationArguments {
  /** The workspace configuration file, relative to the cwd. */
  configurationPath: string;
}

/** Resolved configuration, plus the file's raw object and its path. */
export interface LoadedCallidescopeConfiguration {
  /** The file's own object, before a single default was applied. */
  authored: CallidescopeConfiguration;
  configuration: ResolvedCallidescopeConfiguration;
  /** The absolute path of the file that was read. */
  path: string;
}

/** One project's own configuration file, and the project it configures. */
export interface LoadedProjectConfiguration {
  /** The file's own object, before a single default was applied. */
  authored: CallidescopeConfiguration;
  configuration: ResolvedCallidescopeConfiguration;
  path: string;
  /** Workspace-relative root of the project the file sits at. */
  project: string;
}

/** Arguments accepted by the project configuration loader. */
export interface LoadProjectConfigurationsArguments extends ProjectConfigurationLocation {
  /** Workspace-relative project roots to look beside. */
  projects: readonly string[];
}

/** Where a run's projects keep their own configuration files. */
export interface ProjectConfigurationLocation {
  /** Where each project keeps its file, relative to its root, as the workspace configuration wrote it. Refused when `undefined`. */
  projectConfigurationPath: string | undefined;
  /** A root read first: a project's file there stands for its own, where it has one. */
  projectConfigurationRoot?: string | undefined;
  /** The run's own configuration file, resolved against `workspaceRoot`. A file read as the run's own is never also read as a project's. */
  workspaceConfigurationPath: string;
  workspaceRoot: string;
}

/** Whether a project's own configuration may set one field, or one member. */
export type ProjectFieldPermission = "forbidden" | "permitted";

/** One project's depth and breadth limits, and their file. */
export interface ProjectLimits extends ResolvedCallidescopeReactLimits {
  /** Absent when the project declared no breadth limit, which most do not. */
  maximumCallableBreadth: number | undefined;
  maximumCallableDepth: number;
  /** The file both numbers were written in. Absent when `maximumCallableDepth` was only defaulted. */
  path: string | undefined;
}

/** Limits judging each traced project and the workspace file. */
export interface ProjectLimitsLookup {
  /** Keyed by workspace-relative project root. */
  byProject: ReadonlyMap<string, ProjectLimits>;
  workspace: ProjectLimits;
}

/** Configuration with every default applied; analyzers need no defaults. */
export interface ResolvedCallidescopeConfiguration {
  /** What `exclude` holds before the configuration's or a flag's own globs. */
  defaultExclude: string[];
  directories: string[];
  entryPoints: ResolvedCallidescopeEntryPoints;
  exclude: string[];
  excludeCallees: string[];
  excludeFrom: string[];
  limits: ResolvedCallidescopeLimits;
  /** Where each traced project keeps its own configuration, as authored. No default, so `undefined` is refused when projects are read. */
  projectConfigurationPath?: string | undefined;
  /** Where each traced project keeps its TypeScript configuration, as authored. No default, so `undefined` is refused when projects are discovered. */
  projectTsconfigPath?: string | undefined;
  /** Whether the search for projects stays out of folders whose name starts with a dot. */
  skipsHiddenFolders: boolean;
  testFolders: string[];
  write: ResolvedCallidescopeWriteConfiguration;
}

/** Entry-point rules with defaults applied. */
export interface ResolvedCallidescopeEntryPoints {
  addresses: string[];
  decorators: string[];
  includeExports: boolean;
  includeOrphans: boolean;
  includeTests: boolean;
}

/** JSON output destination with defaults applied. */
export interface ResolvedCallidescopeJsonOutputConfiguration {
  indentation: number;
  path: string;
}

/** Thresholds with defaults applied. */
export interface ResolvedCallidescopeLimits extends ResolvedCallidescopeReactLimits {
  /** Distinct direct callees a callable may have before it is reported. Optional even after resolution, since it has no default. */
  maximumCallableBreadth?: number | undefined;
  maximumCallableDepth: number;
}

/** Markdown destination with defaults applied. Unset `render`/`writeBlock` pick built-ins. */
export interface ResolvedCallidescopeMarkdownOutputConfiguration {
  description: string | undefined;
  endMarker: string;
  heading: string;
  path: string;
  previewCount: number;
  render: RenderMarkdownOutput | undefined;
  startMarker: string;
  writeBlock: undefined | WriteMarkdownOutput;
}

/** React limits with every unset metric made explicit. */
export interface ResolvedCallidescopeReactLimits {
  maximumComponentBreadth: number | undefined;
  maximumComponentDepth: number | undefined;
  maximumDomBreadth: number | undefined;
  maximumDomDepth: number | undefined;
}

/** Output destinations, with defaults applied. Unset means nothing is written. */
export interface ResolvedCallidescopeWriteConfiguration {
  json: ResolvedCallidescopeJsonOutputConfiguration | undefined;
  markdown: ResolvedCallidescopeMarkdownOutputConfiguration | undefined;
  mermaid: ResolvedCallidescopeMarkdownOutputConfiguration | undefined;
}

/** Arguments accepted by the per-project limit resolver. */
export interface ResolveProjectLimitsArguments {
  /** Limits this run's command line overrode. Applied to every project that declared that limit; a flag never supplies a missing one. */
  limitOverrides?: CallidescopeLimitOverrides | undefined;
  /** The configuration files projects declared for themselves. */
  projectConfigurations: readonly LoadedProjectConfiguration[];
  /** Workspace-relative root of every project the run reached. */
  projects: readonly string[];
  /** The limits the workspace file wrote, exactly as authored. Its presence decides whether the workspace row names a file. */
  workspaceAuthoredLimits: CallidescopeLimits | undefined;
  /** The run's own configuration, which the workspace row reads its numbers from. */
  workspaceConfiguration: ResolvedCallidescopeConfiguration;
  /** The file that configuration was read from, when one was found. */
  workspaceConfigurationPath: string;
}

/** Run actions on traced code; its four flags are independent. */
export interface RunMode {
  readonly checksBreadth: boolean;
  readonly checksComponentBreadth: boolean;
  readonly checksComponentDepth: boolean;
  readonly checksDepth: boolean;
  readonly checksDomBreadth: boolean;
  readonly checksDomDepth: boolean;
  readonly checksReports: boolean;
  readonly writes: boolean;
}
