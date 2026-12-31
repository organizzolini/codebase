// 🏷️ Types

/** A name and the range asked of it. */
export type Dependency = [name: string, range: string];

/** What `link` joins. */
export interface LinkArguments {
  /** The snapshot, which gets the `node_modules` folders. */
  directory: string;
  /** The checkout the snapshot is of. */
  root: string;
  /** The nearest `node_modules` at or above it holding packages is used. */
  workingDirectory: string;
}

/** What a snapshot's `package.json` says. */
export interface Manifest {
  /** Each declared dependency and the range it asks for. */
  dependencies: Dependency[];
  /** Its folder, relative to the snapshot. */
  folder: string;
  /** As written, so perhaps no string. */
  name: unknown;
  /** Satisfies no range when it states none. */
  version: string;
}

/** The two real folders being joined, and their packages. */
export interface Workspace {
  checkout: string;
  /** The folders whose `node_modules` hold the packages, nearest first. */
  hosts: readonly string[];
  /** The snapshot's own packages, shallowest first. */
  manifests: readonly Manifest[];
  snapshot: string;
}
