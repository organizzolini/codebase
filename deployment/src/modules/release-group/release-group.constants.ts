// 🔐 Private Constants

// 🔑 Public Constants

/** How many registry calls `runInParallel` makes at once. */
export const PARALLEL_CALLS = 6;

/** The registry the release group is published to, unless overridden. */
export const DEFAULT_NPM_REGISTRY = "https://registry.npmjs.org";

/** Lists this run's publishes under `RUNNER_TEMP`, as `<name>@<version> <integrity>`. */
export const NEWLY_PUBLISHED_FILE = "newly-published.txt";

export const GROUP_UNREADABLE_MESSAGE =
  "❌ Could not read the Nx release group";
