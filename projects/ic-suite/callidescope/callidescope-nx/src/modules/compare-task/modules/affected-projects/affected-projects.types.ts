import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";
import type { FileChanges } from "@codebase/processes";

// 🏷️ Types

/** What a workspace comparison covers. */
export interface AffectedProjects {
  /** The ref compared with, the default resolved. */
  base: string;
  /** Project directories, sorted: those affected, and those deleted. */
  directories: string[];
  /** The workspace root, when a side of the branch may trace it. */
  optionalDirectories: string[];
}

/** What decides the projects a branch affects. */
export interface Branch {
  /** The directories Nx names. */
  readonly affected: readonly string[];
  readonly changes: FileChanges;
  readonly configuration: ResolvedCallidescopeConfiguration;
  /** Absolute. */
  readonly configurationPath: string;
  /** Where each project keeps its program, relative to its root. */
  readonly programPath: string;
  readonly workspaceRoot: string;
}

/** Arguments for listing the projects a branch affects. */
export interface ListAffectedProjectsArguments {
  readonly base?: string | undefined;
  /** The workspace configuration file, as this plugin's registration names it. */
  readonly configurationPath: string;
  readonly head?: string | undefined;
  /** The Nx target whose tasks count: the one every covered project has. */
  readonly target: string;
  readonly workspaceRoot: string;
}
