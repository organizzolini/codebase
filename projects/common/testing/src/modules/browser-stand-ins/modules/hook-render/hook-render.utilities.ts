import { renderHook } from "@testing-library/react";

import type { RenderHookOptions } from "@testing-library/react";

// 🌎 Public Functions

/**
 * The members of a hook's result that a rerender with the same inputs
 * replaces. A hook that keeps its result stable gives none.
 */
export function readChangedMembers(
  useHook: () => object,
  options?: RenderHookOptions<undefined>,
): string[] {
  const { rerender, result } = renderHook(useHook, options);
  const first = new Map<string, unknown>(Object.entries(result.current));

  rerender();

  return Object.keys(result.current).filter(
    (name) => Reflect.get(result.current, name) !== first.get(name),
  );
}

// 🔏 Private Functions
