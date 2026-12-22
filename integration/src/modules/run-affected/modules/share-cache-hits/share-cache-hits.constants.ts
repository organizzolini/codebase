// 🔐 Private Constants

// 🔑 Public Constants

/** Injects the function that builds Nx's remote cache uploader. */
export const REMOTE_CACHE_FACTORY = Symbol("REMOTE_CACHE_FACTORY");

/** Where Nx keeps each task's terminal output, under its cache directory. */
export const TERMINAL_OUTPUTS_DIRECTORY = "terminalOutputs";

export const NO_CACHE_HITS_MESSAGE = "⏭️ No cache hits to share";

/** Reports the cache hits the shared cache now holds. */
export const sharedMessage = (count: number): string =>
  `📤 Shared ${count} cache hits with the shared cache`;
