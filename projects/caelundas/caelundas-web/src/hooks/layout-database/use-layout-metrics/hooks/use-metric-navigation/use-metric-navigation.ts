import { useEffect, useMemo } from "react";

import { useTable } from "../../../use-table/use-table";

import type {
  UseMetricNavigationOptions,
  UseMetricNavigationResult,
} from "./use-metric-navigation.types";

// 🧩 Hook

/**
 * Tells the toolbar how to step by the days the layout measures, each time they change.
 */
export function useMetricNavigation(
  options: Readonly<UseMetricNavigationOptions>,
): UseMetricNavigationResult {
  const { anchor, lastDay, onNavigationChange, onRangeChange, timeZone } =
    options;

  // 🪝 Hooks
  const { createTableNavigation } = useTable();
  const navigation = useMemo(
    () => createTableNavigation({ anchor, lastDay, onRangeChange, timeZone }),
    [anchor, lastDay, onRangeChange, timeZone, createTableNavigation],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    onNavigationChange(navigation);
  }, [navigation, onNavigationChange]);

  // 🎁 Result
  return { navigation };
}
