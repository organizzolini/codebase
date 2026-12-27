// 🏷️ Types

import type { Branch } from "../../snapshots.types";

/** The project a file was in, and is in now. */
export interface FileMove {
  from: PlacedProject | undefined;
  to: PlacedProject | undefined;
}

/** What pairing the projects of a branch's two sides reads. */
export interface PairProjectsArguments {
  branch: Branch;
  /** The project a file marks the folder of; a manifest does by default. */
  projectOf?: (file: string) => string | undefined;
  /** The folder paths are told from, its links followed. */
  workingDirectory: string;
}

/** A folder of one side holding a project. */
export interface PlacedProject {
  /** As its manifest gives it; undefined when none does. */
  name: string | undefined;
  root: string;
}
