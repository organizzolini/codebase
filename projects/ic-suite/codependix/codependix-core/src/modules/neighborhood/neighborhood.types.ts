// 🏷️ Types

import type { ProjectGraph } from "@nx/devkit";

/** A workspace project the Nx graph knows about. */
export interface NxProject {
  /** Absolute path of the project directory. */
  readonly absoluteRoot: string;
  readonly name: string;
  /** For the workspace root's project, the absolute paths of all others. */
  readonly nestedRoots?: readonly string[] | undefined;
  /**
   * The project's own Nx tags, empty when it declares none. Carried here so
   * tag gates read the project, not the Nx graph.
   */
  readonly tags: string[];
}

/** Opaque Nx project graph handle; read `NxProject` instead. */
export type NxProjectGraph = ProjectGraph;
