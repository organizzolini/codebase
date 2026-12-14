// 🏷️ Types

/** A project tagged `language:python`; no marker file identifies one. */
export interface PythonProject {
  /** Absolute path of the project directory. */
  readonly absoluteRoot: string;
  /** Project directory name, which is also the Nx project name. */
  readonly name: string;
}
