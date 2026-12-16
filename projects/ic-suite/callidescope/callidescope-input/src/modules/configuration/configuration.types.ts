// 🏷️ Types

import type {
  CallidescopeConfiguration,
  CallidescopeLimits,
  CallidescopeReactLimits,
  ResolvedCallidescopeConfiguration,
} from "@callidescope/interface";

/** Limits a flag overrode; absent members were not supplied. */
export interface CallidescopeLimitOverrides extends CallidescopeReactLimits {
  maximumCallableBreadth?: number | undefined;
  maximumCallableDepth?: number | undefined;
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
export interface LoadProjectConfigurationsArguments {
  /** Where each project keeps its file, relative to its root, as the workspace configuration wrote it. Refused when `undefined`. */
  projectConfigurationPath: string | undefined;
  /** Workspace-relative project roots to look beside. */
  projects: readonly string[];
  /** The run's own configuration file, resolved against `workspaceRoot`. A file read as the run's own is never also read as a project's. */
  workspaceConfigurationPath: string;
  workspaceRoot: string;
}

/** Whether a project's own configuration may set one field, or one member. */
export type ProjectFieldPermission = "forbidden" | "permitted";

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
