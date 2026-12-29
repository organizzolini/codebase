import type { LineConnection } from "../../reader.types";
import type { UseMergedLinesResult } from "./use-merged-lines.types";

// 🧩 Hook

/**
 * Merges the lines read into those held.
 */
export function useMergedLines(): UseMergedLinesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { mergeLines };
}

// 🔏 Private Functions

/**
 * Appends a later page of lines to the lines loaded so far.
 */
function mergeLines(
  loaded: LineConnection,
  next: LineConnection,
): LineConnection {
  return {
    edges: [...loaded.edges, ...next.edges],
    pageInfo: next.pageInfo,
  };
}
