// 🏷️ Types

/** What finding a workspace configuration's project reads. */
export interface FindWorkspaceProjectArguments {
  /** From the workspace root, however it is spelled. */
  configurationPath: string;
  /** Whether a folder, from the workspace root, is a project. */
  isProject: (folder: string) => boolean;
  workspaceRoot: string;
}
