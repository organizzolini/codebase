// 🏷️ Types

import type { ProjectScope } from "../../../instances/instances.types";
import type { Tree } from "@nx/devkit";

/** What finding a project by its name takes. */
export interface FindProjectArguments {
  readonly name: string;
  readonly tree: Tree;
}

/** Every project of a workspace, by whether its manifests were matched. */
export interface MatchedProjects {
  /** Those the plugin's registration leaves out. */
  readonly excludedProjects: readonly ProjectScope[];
  /** The folder of every project, those left out included. */
  readonly projectRoots: readonly string[];
  readonly projects: readonly ProjectScope[];
}

/** What reading one project's manifests takes. */
export interface ReadProjectArguments {
  /** Project root, relative to the workspace root. */
  readonly root: string;
  readonly workspaceRoot: string;
}

/** What reading the projects among matched manifests takes. */
export interface ReadProjectsArguments {
  /** Every `project.json` and `package.json` Nx matched, from the workspace root. */
  readonly files: readonly string[];
  readonly workspaceRoot: string;
}
