import { useMemo } from "react";

import type {
  UseYearNavigationProperties,
  UseYearNavigationResult,
} from "./use-year-navigation.types";

// 🧩 Hook

/**
 * Titles the year, and steps to the first day of the one beside it.
 */
export function useYearNavigation(
  properties: Readonly<UseYearNavigationProperties>,
): UseYearNavigationResult {
  const { anchor, onDateChange } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const year = anchor.getUTCFullYear();
  const navigation = useMemo(
    () => ({
      next: () => {
        onDateChange(new Date(Date.UTC(year + 1, 0, 1, 12)));
      },
      prev: () => {
        onDateChange(new Date(Date.UTC(year - 1, 0, 1, 12)));
      },
      title: String(year),
      today: () => {
        onDateChange(new Date());
      },
    }),
    [onDateChange, year],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { navigation };
}
