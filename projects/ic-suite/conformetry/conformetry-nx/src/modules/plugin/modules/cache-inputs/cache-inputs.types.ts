// 🏷️ Types

import type { ConformetryConfiguration } from "@conformetry/interface";

/** A file, glob or named input, or a command Nx hashes. */
export type InferredInput = string | { readonly runtime: string };

/** What a validation reads besides the project's own files. */
export interface ListCacheInputsArguments {
  readonly configuration: ConformetryConfiguration;
  /** Absolute path of the file `configuration` was loaded from. */
  readonly configurationPath: string;
  readonly workspaceRoot: string;
}
