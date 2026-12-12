import { useCallback } from "react";

import type { UseOutsideDatasetResult } from "./use-outside-dataset.types";

// 🧩 Hook

/**
 * Gives the outside dataset the dates it names, in the data's own time zone.
 */
export function useOutsideDataset(timeZone: string): UseOutsideDatasetResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Writes a date as the medium date of the data's time zone.
   */
  const formatDate = useCallback(
    (date: Date): string =>
      date.toLocaleDateString("en-US", { dateStyle: "medium", timeZone }),
    [timeZone],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatDate };
}
