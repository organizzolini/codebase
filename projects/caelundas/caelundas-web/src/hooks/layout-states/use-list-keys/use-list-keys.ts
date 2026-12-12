import { useMemo } from "react";

import type { UseListKeysResult } from "./use-list-keys.types";

// 🧩 Hook

/**
 * Names the items of a list that never reorders, so each can be a key.
 */
export function useListKeys(prefix: string, count: number): UseListKeysResult {
  // 🪝 Hooks

  // 🏗 Setup
  const keys = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => `${prefix}-${String(index)}`),
    [count, prefix],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { keys };
}
