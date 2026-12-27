// 🏷️ Types

/** What `link` joins. */
export interface LinkArguments {
  /** The snapshot, which gets the `node_modules` folders. */
  directory: string;
  /** The checkout the snapshot is of. */
  root: string;
  /** The nearest `node_modules` at or above it holds the packages. */
  workingDirectory: string;
}

/** What a snapshot's `package.json` says. */
export interface Manifest {
  /** Each declared dependency and the range it asks for. */
  dependencies: [name: string, range: string][];
  /** Its folder, relative to the snapshot. */
  folder: string;
  /** As written, so perhaps no string. */
  name: unknown;
  /** Satisfies no range when it states none. */
  version: string;
}

/** The two real folders being joined. */
export interface Workspace {
  checkout: string;
  /** The folders whose `node_modules` hold the packages, nearest first. */
  hosts: readonly string[];
  snapshot: string;
}
