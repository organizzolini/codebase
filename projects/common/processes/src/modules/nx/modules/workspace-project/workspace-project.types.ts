// 🏷️ Types

/** What finding the projects that hold some folders reads. */
export interface FindHoldersArguments {
  /** From the workspace root, in Nx's spelling; they need not exist. */
  folders: readonly string[];
  workspaceRoot: string;
}

/** What picking the projects among matched manifests reads. */
export interface FindProjectsArguments {
  /** Every `project.json` and `package.json` Nx matched, from the workspace root. */
  files: readonly string[];
  workspaceRoot: string;
}

/** What finding a workspace configuration's project reads. */
export interface FindWorkspaceProjectArguments {
  /** From the workspace root, however it is spelled. */
  configurationPath: string;
  workspaceRoot: string;
}

/** What loading functions of the installed Nx reads. */
export interface LoadFromNxArguments<FunctionName extends string> {
  functionNames: readonly FunctionName[];
  module: string;
  workspaceRoot: string;
}

/** What this module calls of Nx's own `package.json` plugin. */
export interface PackageJsonPlugin {
  buildPackageJsonPatterns: (workspaceRoot: string) => PackageJsonPatterns;
  buildPackageJsonWorkspacesMatcher: (
    patterns: PackageJsonPatterns,
  ) => (manifestPath: string) => boolean;
}

/** What this module calls of Nx's own file listing. */
export interface WorkspaceContext {
  globWithWorkspaceContextSync: (
    workspaceRoot: string,
    globs: string[],
  ) => string[];
}

/** The package globs of a workspace, handed back to Nx unread. */
type PackageJsonPatterns = Readonly<Record<string, unknown>>;
