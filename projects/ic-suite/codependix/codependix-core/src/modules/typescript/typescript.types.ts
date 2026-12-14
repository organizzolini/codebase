// 🏷️ Types

import type ts from "typescript";

/** A project with a tsconfig at the configured path. */
export interface TypescriptProject {
  /** Absolute path of the project directory. */
  readonly absoluteRoot: string;
  /** Project directory name, which is also the Nx project name. */
  readonly name: string;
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
