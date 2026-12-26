// 🏷️ Types

/** Arguments for writing report files. */
export interface PublishArguments {
  /** The workspace configuration file, as this plugin's registration names it. */
  readonly configurationPath: string;
  /** What to read, and whose reports alone to write; the whole workspace when undefined. */
  readonly scope?:
    | undefined
    | {
        readonly directories: readonly string[];
        readonly judgedProjectNames: readonly string[];
      };
  readonly workspaceRoot: string;
}
