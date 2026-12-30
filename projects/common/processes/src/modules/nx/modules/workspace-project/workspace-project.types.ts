// 🏷️ Types

/** What finding a workspace configuration's project reads. */
export interface FindWorkspaceProjectArguments {
  /** From the workspace root, however it is spelled. */
  configurationPath: string;
  workspaceRoot: string;
}

/** What judging whether a folder is a project reads. */
export interface IsProjectArguments {
  /** From the workspace root. */
  projectRoot: string;
  workspaceRoot: string;
}
