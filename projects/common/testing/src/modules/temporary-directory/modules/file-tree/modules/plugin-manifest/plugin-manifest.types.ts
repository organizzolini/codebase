// 🏷️ Types

/** An Nx plugin package whose manifests a test checks. */
export interface PluginManifest {
  /** Every executor it ships. */
  readonly executors: readonly string[];
  /** Every generator it ships. */
  readonly generators?: readonly string[];
  /** The package's npm name. */
  readonly name: string;
  /** Absolute path of the package's root. */
  readonly packageDirectory: string;
}

/** One module or schema a manifest entry names. */
export interface PluginReference {
  /** The executor or generator naming it. */
  readonly entry: string;
  /** The entry's field naming it, such as `implementation`. */
  readonly field: string;
  /** Folder its collection is kept in, such as `src/executors`. */
  readonly folder: string;
  readonly value: unknown;
}

/** An Nx plugin's registration in a workspace's `nx.json`. */
export interface PluginRegistration {
  /** The plugin's npm name. */
  readonly plugin: string;
  /** A source file that must invalidate every target, without its extension. */
  readonly source: string;
  /** Absolute path of the workspace holding `nx.json`. */
  readonly workspaceRoot: string;
}
