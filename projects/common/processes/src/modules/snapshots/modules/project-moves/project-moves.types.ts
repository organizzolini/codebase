// 🏷️ Types

import type { Branch } from "../../snapshots.types";

/** The folders of the projects a file was and is in. */
export interface FileMove {
  from: string | undefined;
  to: string | undefined;
}

/** Where each path went: undefined when another project replaced it. */
export type Moves = ReadonlyMap<string, string | undefined>;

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
