// 🏷️ Types

import type { ResolvedCoinagerieConfiguration } from "@coinagerie/input";

/** Which projects of a workspace to measure. */
export interface MeasureArguments {
  /** Folders of the projects to measure, from the root; all when undefined. */
  readonly directories?: readonly string[] | undefined;
  /** Where each project holds its configuration, from its folder. */
  readonly projectConfigurationPath: string;
  /** Whether to list the glossaries of the projects not measured. */
  readonly shouldListOthers?: boolean | undefined;
  /** The workspace root. */
  readonly workingDirectory: string;
}

/** One project's configuration, and the words its code uses. */
export interface ReadProject {
  readonly configuration: ResolvedCoinagerieConfiguration;
  /** Sorted and de-duplicated. */
  readonly words: string[];
}
