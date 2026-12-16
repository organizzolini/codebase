import type { CallidescopeOutputFormat } from "@callidescope/interface";
// 🏷️ Types

/** Options the `depth` and `breadth` executors accept. */
export interface AddressExecutorOptions {
  /** The callables to look up, each `<file>#<qualified-name>`. Plural, so one run answers about a whole rename. */
  readonly addresses?: string[] | undefined;
  readonly configuration: string;
  readonly format?: string | undefined;
  /** Nx project names to resolve against, replacing the target's own project. */
  readonly projects?: string[] | undefined;
  /** Nx project tags to resolve against, matching a project carrying any of them. */
  readonly tags?: string[] | undefined;
  /** Widen the selection along the Nx dependency graph. Defaults to true. */
  readonly withDependencies?: boolean | undefined;
}

/** Arguments for looking callables up inside a resolved selection. */
export interface LookupArguments {
  /** Each `<file>#<qualified-name>`, the form every callidescope stack prints. */
  readonly addresses: readonly string[];
  readonly configurationPath: string;
  /** Workspace-relative directories the lookup resolves the address against. */
  readonly directories: readonly string[];
  readonly format?: CallidescopeOutputFormat | undefined;
  /** Where the run was started, which the configuration path and every directory are read from. */
  readonly workspaceRoot: string;
}

/** What one lookup produced. */
export interface LookupResult {
  /** False when any address named nothing the run traced. */
  readonly ok: boolean;
  /**
   * The rendered report, or the reason every address that failed could not be
   * resolved.
   */
  readonly report: string;
}
