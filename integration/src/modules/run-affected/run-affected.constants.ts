// 🔐 Private Constants

// 🔑 Public Constants

/** The Nx flag naming the projects a run leaves out. */
export const EXCLUDE_FLAG = "--exclude=";

/** Conformetry templates `.nxignore` hides, so editing one selects no instance. */
export const TEMPLATE_PATTERN =
  /^configuration\/ic-suite\/conformetry-templates\//u;

/** Added on template changes, since every instance takes the config. */
export const TEMPLATE_SELECTOR = "configuration/ic-suite/conformetry.config.ts";

/** The value of `INCLUDE_TEMPLATES` that selects every instance on a template change. */
export const INCLUDE_TEMPLATES_VALUE = "true";

/** The only event that shares: it saves no Actions cache. */
export const SHARING_EVENT_NAME = "merge_group";

export const TARGET_UNSET_MESSAGE =
  "❌ TARGET is unset; name the Nx target to run";

export const REVISIONS_UNSET_MESSAGE =
  "❌ NX_BASE and NX_HEAD are unset; run setup-codebase first";

/** Heads the list of changed templates that select every conformetry instance. */
export const templateFilesHeading = (target: string): string =>
  `🧬 Selecting every conformetry instance for ${target}, templates changed:`;
