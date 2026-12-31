// 🏷️ Types

import type {
  CodependixProjectDetection,
  TypescriptImportGraph,
} from "@codependix/interface";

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

/** How projects of one kind are told from the rest. */
export interface DetectionContext {
  readonly projectDetection: CodependixProjectDetection;
  /** The workspace root, absolute. */
  readonly workingDirectory: string;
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
  /** What each file's name matches. */
  readonly pattern: RegExp;
}

/** Where a project is, and which projects are beneath it. */
export interface ProjectFolder {
  readonly absoluteRoot: string;
  readonly name: string;
  /** For the workspace root's project, the absolute paths of all others. */
  readonly nestedRoots?: readonly string[] | undefined;
}

/** A project's folder, and its Nx tags. */
export interface TaggedProject extends ProjectFolder {
  readonly tags: readonly string[];
}
