import { MAX_NUMBER } from "../../number-page.constants";

import type { UseStoredNumberResult } from "./use-stored-number.types";

// 🧩 Hook

/**
 * Tells a number the database holds from others.
 */
export function useStoredNumber(): UseStoredNumberResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isStoredNumber };
}

// 🔏 Private Functions

/**
 * Whether a term of a sequence has a page of its own.
 */
function isStoredNumber(term: number): boolean {
  return Number.isInteger(term) && term >= 1 && term <= MAX_NUMBER;
}
