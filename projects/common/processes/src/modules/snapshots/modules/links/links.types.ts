// 🏷️ Types

/** What `link` joins. */
export interface LinkArguments {
  /** The snapshot, which gets the `node_modules` folders. */
  directory: string;
  /** The checkout, whose packages are installed. */
  root: string;
}

/** What a snapshot's `package.json` says. */
export interface Manifest {
  /** Each declared dependency and the range it asks for. */
  dependencies: [name: string, range: string][];
  /** Its folder, relative to the snapshot. */
  folder: string;
  name: string | undefined;
}

/** The two real folders being joined. */
export interface Workspace {
  checkout: string;
  snapshot: string;
}
