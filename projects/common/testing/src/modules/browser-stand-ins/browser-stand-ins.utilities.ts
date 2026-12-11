import type { ServerFunctionBuilder } from "./browser-stand-ins.types";

// 🌎 Public Functions

/**
 * Stands in for TanStack Start's `createServerFn`, which only runs in the Start
 * server, so a route test swaps it in via `vi.mock`.
 */
export function createServerFunctionStandIn(
  _options?: unknown,
): ServerFunctionBuilder {
  const builder: ServerFunctionBuilder = {
    handler: passThrough,
    validator: () => builder,
  };

  return builder;
}

/**
 * A jsdom stand-in for `window.matchMedia`, which components read on render:
 * every query reports no match and no listener is ever called.
 */
export function matchMediaStandIn(query: string): MediaQueryList {
  const list = {
    addEventListener: ignore,
    dispatchEvent: () => false,
    matches: false,
    media: query,
    onchange: null,
    removeEventListener: ignore,
  };

  return Object.assign(list, {
    addListener: ignore,
    removeListener: ignore,
  }) as MediaQueryList;
}

// 🔏 Private Functions

/** Does nothing, as a listener registration the stand-in never acts on. */
function ignore(): void {}

/** Hands its argument back unchanged. */
function passThrough<Value>(value: Value): Value {
  return value;
}
