// 🏷️ Types

import type { ProjectFolder } from "../project-files/project-files.types";
import type ts from "typescript";

/** Imports one file by its absolute path, and gives what it exports by name. */
export type ImportFile = (
  fileName: string,
) => Promise<Readonly<Record<string, unknown>>>;

/** The compiler options of a project's configurations, as its files are loaded with. */
export interface ProjectOptions {
  /** Those of the first configuration naming each file, by absolute path. */
  readonly byFile: ReadonlyMap<string, ts.CompilerOptions>;
  /** Those of every other file. */
  readonly first: ts.CompilerOptions;
}

/** What one tsconfig says, with what is wrong with it. */
export interface TypescriptConfiguration extends Pick<
  ts.ParsedCommandLine,
  "errors" | "fileNames" | "options"
> {
  readonly tsconfigPath: string;
}

/** One configuration's program, whose host and options resolution must reuse. */
export interface TypescriptProgram {
  readonly host: ts.CompilerHost;
  readonly options: ts.CompilerOptions;
  readonly program: ts.Program;
}

/** A project with a tsconfig at the configured path. */
export interface TypescriptProject extends ProjectFolder {
  /** Absolute path of the project's tsconfig. */
  readonly tsconfigPath: string;
}

/** A program for each configuration holding a project's files, each file in one. */
export interface TypescriptProjectProgram {
  readonly programs: readonly TypescriptProgram[];
  readonly project: TypescriptProject;
}
