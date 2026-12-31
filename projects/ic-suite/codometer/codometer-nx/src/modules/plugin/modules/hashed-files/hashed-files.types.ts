// 🏷️ Types

import type { PluginInput } from "../../../options/options.types";
import type { NamedInputs } from "../../plugin.types";

/** One input as a glob from the workspace root. */
export interface InputPattern {
  readonly glob: string;
  readonly isExcluded: boolean;
  /** Whether it matches any project's files, not only its own. */
  readonly isWorkspace: boolean;
}

/** Arguments for asking which files a target does not hash. */
export interface ListMissingArguments {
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
