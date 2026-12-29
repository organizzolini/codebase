// 🏷️ Types

import type { EmittedFile } from "../../../generator/generator.types";
import type { Instance } from "@conformetry/core";
import type { ConformetryConfiguration } from "@conformetry/interface";

/** A file, glob or named input, or a command Nx hashes. */
export type InferredInput = string | { readonly runtime: string };

/** What a validation of any project reads. */
export interface ListCacheInputsArguments {
  readonly configuration: ConformetryConfiguration;
  /** Absolute path of the file `configuration` was loaded from. */
  readonly configurationPath: string;
  /** The plugin the validation expects to be emitted, which the names and tags of every project shape. */
  readonly expectedPlugin: readonly EmittedFile[];
  readonly workspaceRoot: string;
}

/** The instances of each project whose files Nx may not hash. */
export interface ListInstanceInputsArguments {
  readonly configuration: ConformetryConfiguration;
  /** By the folder of the project they belong to. */
  readonly instances: ReadonlyMap<string, readonly Instance[]>;
  /** Every project's folder, as Nx gives a file to the deepest. */
  readonly projectRoots: readonly string[];
  readonly workspaceRoot: string;
}
