import { useCallback } from "react";

import type { UseServerViewportResult } from "./use-server-viewport.types";

// 🧩 Hook

/**
 * The viewport the server renders for, where there is no window to ask.
 */
export function useServerViewport(): UseServerViewportResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const isWideOnServer = useCallback((): boolean => true, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { isWideOnServer };
}
