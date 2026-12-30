import { renderHook } from "@testing-library/react";

import type { RenderHookOptions } from "@testing-library/react";

// 🌎 Public Functions

/**
 * The members of a hook's result that a rerender with the same inputs
 * replaces or drops. A hook that keeps its result stable gives none.
 */
export function readChangedMembers(
  useHook: () => object,
  options?: RenderHookOptions<undefined>,
): string[] {
  const { rerender, result } = renderHook(useHook, options);
  const first = new Map<string, unknown>(Object.entries(result.current));

  rerender();

  const next = new Map<string, unknown>(Object.entries(result.current));

  return [...new Set([...first.keys(), ...next.keys()])].filter(
    (name) => next.get(name) !== first.get(name),
  );
}

// 🔏 Private Functions
