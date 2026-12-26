// 🏷️ Types

/** What `listAffected` asks about. */
export interface AffectedArguments {
  /** The ref the branch left. */
  base: string;
  /** The ref compared; the working tree when undefined. */
  head?: string | undefined;
  /** The Nx target whose tasks count. */
  target: string;
}

/** A project whose task a branch affects. */
export interface AffectedProject {
  /** Its folder, relative to the workspace. */
  directory: string;
  name: string;
}
