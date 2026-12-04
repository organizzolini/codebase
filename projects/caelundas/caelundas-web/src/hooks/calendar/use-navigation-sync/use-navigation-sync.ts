import { useEffect, useMemo } from "react";

import { useTableNavigation } from "../../table/use-table-navigation/use-table-navigation";

import type {
  UseNavigationSyncOptions,
  UseNavigationSyncResult,
} from "./use-navigation-sync.types";

// 🧩 Hook

/**
 * Tells the toolbar how to step through the days from the anchor, again whenever they change.
 */
export function useNavigationSync(
  options: Readonly<UseNavigationSyncOptions>,
): UseNavigationSyncResult {
  const { anchor, dayCount, onDateChange, onNavigationChange, timeZone } =
    options;

  // 🪝 Hooks
  const { createTableNavigation } = useTableNavigation();

  // 🏗 Setup
  const navigation = useMemo(
    () => createTableNavigation({ anchor, dayCount, onDateChange, timeZone }),
    [anchor, createTableNavigation, dayCount, onDateChange, timeZone],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    onNavigationChange(navigation);
  }, [navigation, onNavigationChange]);

  // 🎁 Result
  return { navigation };
}
