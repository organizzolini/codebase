// 🏷️ Types

import type { Tree } from "@nx/devkit";

/** What finding a project by its name takes. */
export interface FindProjectArguments {
  readonly name: string;
  readonly tree: Tree;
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
