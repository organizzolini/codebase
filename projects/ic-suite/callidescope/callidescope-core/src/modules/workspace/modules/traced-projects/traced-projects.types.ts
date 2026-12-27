// 🏷️ Types

import type { FileFilter, WorkspaceProject } from "../../workspace.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

/** The projects of one run, and the exclusions they were found under. */
export interface TracedProjects {
  readonly fileFilter: FileFilter;
  /** Whether a run of every project leaves out a root holding a program, as others lie beneath. */
  readonly isRootLeftOut: boolean;
  /** The projects a run was pointed at: the named ones, or every traced one. */
  readonly startingProjects: WorkspaceProject[];
  /** Every project of the workspace, those left untraced included. */
  readonly workspaceProjects: WorkspaceProject[];
}

/** The workspace, and how the run reading it is configured. */
export interface TracedProjectsArguments {
  readonly configuration: ResolvedCallidescopeConfiguration;
  /** The file `configuration` was read from. */
  readonly configurationPath: string;
  /** Where a project's configuration file is read first, its own standing in. */
  readonly projectConfigurationRoot?: string | undefined;
  readonly workspaceRoot: string;
}
