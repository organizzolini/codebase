// 🔐 Private Constants

// 🔑 Public Constants

/** The longest all uploads may take: a job matters more. */
export const SHARING_BUDGET_MILLISECONDS = 120_000;

/** Says an upload outlived the budget. */
export const OUT_OF_TIME = Symbol("OUT_OF_TIME");

/** Injects the function that builds Nx's remote cache uploader. */
export const REMOTE_CACHE_FACTORY = Symbol("REMOTE_CACHE_FACTORY");

/** Where Nx keeps each task's terminal output, under its cache directory. */
export const TERMINAL_OUTPUTS_DIRECTORY = "terminalOutputs";

export const NO_CACHE_HITS_MESSAGE = "⏭️ No cache hits to share";

/** Reports the cache hits the budget left unshared. */
export const outOfTimeMessage = (count: number): string =>
  `⚠️ Out of time: ${count} cache hits were not shared`;

/** Reports the cache hits the shared cache now holds. */
export const sharedMessage = (count: number): string =>
  `📤 Shared ${count} cache hits with the shared cache`;
