// 🏷️ Types

import type { PluginInput } from "../../../options/options.types";
import type { NamedInputs } from "../../plugin.types";

/** Arguments for asking whether a target hashes a file. */
export interface IsHashedArguments {
  /** From the workspace root. */
  readonly file: string;
  /** Every input of the target. */
  readonly inputs: readonly PluginInput[];
  /** Those of `nx.json`. */
  readonly namedInputs: NamedInputs;
  readonly projectRoot: string;
  /** Every project's, since Nx hashes a file with the deepest one alone. */
  readonly projectRoots: readonly string[];
  readonly workspaceRoot: string;
}

/** What a project's manifests say of its own named inputs. */
export interface ManifestNamedInputs {
  readonly namedInputs?: NamedInputs;
  /** Where a `package.json` keeps them. */
  readonly nx?: { readonly namedInputs?: NamedInputs };
}
