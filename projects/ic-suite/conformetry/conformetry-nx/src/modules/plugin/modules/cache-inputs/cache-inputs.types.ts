// 🏷️ Types

import type { EmittedFile } from "../../../generator/generator.types";
import type { Instance } from "@conformetry/core";
import type { ConformetryConfiguration } from "@conformetry/interface";
import type { TargetConfiguration } from "@nx/devkit";

/** What tells whether a cached result would outlive what the run reads. */
export interface AssertInputsInferredArguments {
  /** Absolute path of the configuration the run checks against. */
  readonly configurationPath: string;
  /** The target as Nx runs it, when Nx does. */
  readonly target: TargetConfiguration<unknown> | undefined;
  readonly workspaceRoot: string;
}

/** A file, glob or named input, or a command Nx hashes. */
export type InferredInput = string | { readonly runtime: string };

/** What the validations of a workspace read. */
export interface ListCacheInputsArguments {
  readonly configuration: ConformetryConfiguration;
  /** Absolute path of the file `configuration` was loaded from. */
  readonly configurationPath: string;
  /** The plugin the validation expects to be emitted, which the names and tags of every project shape. */
  readonly expectedPlugin: readonly EmittedFile[];
  /** By the folder of the project they belong to. */
  readonly instances: ReadonlyMap<string, readonly Instance[]>;
  readonly workspaceRoot: string;
}
