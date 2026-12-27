// 🏷️ Types

import type { ProjectFolder } from "../project-files/project-files.types";
import type ts from "typescript";

/** A project with a tsconfig at the configured path. */
export interface TypescriptProject extends ProjectFolder {
  /** Absolute path of the project's tsconfig. */
  readonly tsconfigPath: string;
}

/** Program, host, and options; import resolution must reuse them. */
export interface TypescriptProjectProgram {
  readonly host: ts.CompilerHost;
  readonly options: ts.CompilerOptions;
  readonly program: ts.Program;
  readonly project: TypescriptProject;
}
