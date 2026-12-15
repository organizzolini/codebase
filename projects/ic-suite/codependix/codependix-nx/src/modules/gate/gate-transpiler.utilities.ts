import { createRequire } from "node:module";

import { TRANSPILER_GLOBAL_KEY } from "./gate.constants";

import type {
  ModuleRegistry,
  TranspilerGlobal,
  TranspilerHooks,
  TranspilerState,
} from "./gate.types";

// 🌎 Public Functions

/**
 * Registers the swc hooks importing workspace TypeScript, decorator metadata included, and
 * returns the call that releases this run's hold on them.
 */
export function registerTranspiler(): () => void {
  const load = createRequire(import.meta.url);
  const state = resolveState();

  // Nx stops transpiling once it has loaded this plugin, so the run brings its own hooks.
  // `module.register` is deprecated (DEP0205), but swc's asynchronous hooks have no
  // replacement and cannot be undone, so the ESM loader is registered once per process.
  if (!state.esmRegistered) {
    state.esmRegistered = true;
    (load("node:module") as ModuleRegistry).register(
      "@swc-node/register/esm",
      import.meta.url,
    );
  }

  // Overlapping runs share one CommonJS registration, so none unregisters it under another.
  if (state.openRuns === 0) {
    state.unregisterCommonJs = (
      load("@swc-node/register/register") as TranspilerHooks
    ).register();
  }

  state.openRuns += 1;

  return (): void => {
    state.openRuns -= 1;

    if (state.openRuns === 0) {
      state.unregisterCommonJs?.();
    }
  };
}

// 🔏 Private Functions

/** Returns, creating it on first use, the state kept on `globalThis` for the whole process. */
function resolveState(): TranspilerState {
  const globalScope: TranspilerGlobal = globalThis;

  globalScope[TRANSPILER_GLOBAL_KEY] ??= {
    esmRegistered: false,
    openRuns: 0,
    unregisterCommonJs: undefined,
  };

  return globalScope[TRANSPILER_GLOBAL_KEY];
}
