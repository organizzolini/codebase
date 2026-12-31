// 🔐 Private Constants

// 🔑 Public Constants

/** Each field naming a module Nx loads, and that module's file name. */
export const MODULE_NAMES: ReadonlyMap<string, string> = new Map([
  ["batchImplementation", "batch-executor"],
  ["factory", "generator"],
  ["implementation", "executor"],
]);
