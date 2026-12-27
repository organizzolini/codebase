// 🏷️ Types

import type { ProjectOptions } from "../../../typescript/typescript.types";
import type ts from "typescript";

/** What following the names of one file needs. */
export interface DeclarationsContext {
  /** The files read so far, by absolute path. */
  readonly files: Map<string, DeclaringFile>;
  readonly options: ProjectOptions;
}

/** What one file's own text says of the names it uses. */
export interface DeclaringFile {
  readonly fileName: string;
  /** Where each name it imports or hands on comes from, by the name it has here. */
  readonly imported: ReadonlyMap<string, ImportedName>;
  readonly sourceFile: ts.SourceFile;
  /** What it hands every export of on. */
  readonly spread: readonly string[];
}

/** A name another file exports, or this one where no specifier is given. */
export interface ImportedName {
  readonly name: string;
  readonly specifier: string | undefined;
}

/** A name, and the file to look it up in. */
export interface NameInFile {
  /** Absolute path of the file. */
  readonly fileName: string;
  readonly name: string;
}
