// 🏷️ Types

import type { TypescriptImportGraph } from "@codependix/interface";

/** What building one project's file import graph reads. */
export interface BuildImportGraphArguments {
  /** The files one file imports, absolute; undefined for one not found. */
  readonly findTargets: (
    sourceFileName: string,
  ) => readonly (string | undefined)[];
  /** Absolute paths an import may lead to. */
  readonly ownedFileNames: ReadonlySet<string>;
  readonly project: ProjectFolder;
  /** Absolute paths of the files whose imports are read. */
  readonly sourceFileNames: readonly string[];
}

/** Files and the imports between them, the same in every language. */
export type FileImportGraph = TypescriptImportGraph;

/** Which files to list. */
export interface ListFilesArguments {
  readonly directory: string;
  /** Names of folders never entered. */
  readonly excludedNames?: ReadonlySet<string>;
  /** Folders of other projects, absolute, never entered either. */
  readonly nestedRoots?: readonly string[] | undefined;
  /** What each file's name ends in. */
  readonly suffix: string;
}

/** Where a project is, and which projects are beneath it. */
export interface ProjectFolder {
  readonly absoluteRoot: string;
  readonly name: string;
  /** Absolute paths of the projects beneath it, whose files are not its own. */
  readonly nestedRoots?: readonly string[] | undefined;
}
