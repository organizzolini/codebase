import type { UseHasContentResult } from "./use-has-content.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Whether a slot the page handed a component holds anything to draw.
 */
export function useHasContent(node: ReactNode): UseHasContentResult {
  // 🪝 Hooks

  // 🏗 Setup
  const hasContent = node !== undefined && node !== null;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { hasContent };
}
