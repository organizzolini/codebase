// 🏷️ Types

import type { ProjectSelection } from "../side-measurement/side-measurement.types";

/** Which two refs to compare, and what of them. */
export interface CompareReferencesArguments extends ProjectSelection {
  /** The ref the branch left; origin's default, else `main`, when undefined. */
  readonly base?: string | undefined;
  /** The configuration file both sides are measured under. */
  readonly configurationPath: string;
  /**
   * Folders to cover on both sides which, unlike `projects`, may hold no project: a host saw a project file deleted from each.
   */
  readonly formerDirectories?: readonly string[] | undefined;
  /** The ref compared, the working tree by default. */
  readonly head?: string | undefined;
  readonly workingDirectory: string;
}
