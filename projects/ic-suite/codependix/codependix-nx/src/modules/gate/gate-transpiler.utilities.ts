import { createRequire } from "node:module";

import type { ModuleRegistry, TranspilerHooks } from "./gate.types";

// 🌎 Public Functions

/**
 * Registers the swc hooks importing workspace TypeScript, decorator metadata included, and
 * returns the call that unregisters them.
 */
export function registerTranspiler(): () => void {
  const load = createRequire(import.meta.url);

  // Nx stops transpiling once it has loaded this plugin, so the run brings its own hooks.
  // `module.register` is deprecated (DEP0205), but swc's asynchronous hooks have no
  // replacement; it cannot be undone, so only the CommonJS hooks are unregistered.
  (load("node:module") as ModuleRegistry).register(
    "@swc-node/register/esm",
    import.meta.url,
  );

  return (load("@swc-node/register/register") as TranspilerHooks).register();
}

// 🔏 Private Functions
