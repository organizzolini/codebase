// 🏷️ Types

import type { ProjectGraph } from "@nx/devkit";

/** A workspace project the Nx graph knows about. */
export interface NxProject {
  /** Absolute path of the project directory. */
  readonly absoluteRoot: string;
  readonly name: string;
  /** Absolute paths of the projects beneath it, whose files are not its own. */
  readonly nestedRoots?: readonly string[] | undefined;
  /**
   * The project's own Nx tags, empty when it declares none. Carried here so
   * tag gates read the project, not the Nx graph.
   */
  readonly tags: string[];
}

/** Opaque Nx project graph handle; read `NxProject` instead. */
export type NxProjectGraph = ProjectGraph;
