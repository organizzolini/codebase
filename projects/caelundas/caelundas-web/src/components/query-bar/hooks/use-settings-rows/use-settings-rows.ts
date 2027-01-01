import { useDisplaySky } from "./hooks/use-display-sky/use-display-sky";
import { useNotificationsRow } from "./hooks/use-notifications-row/use-notifications-row";
import { useSkyfieldDisplay } from "./hooks/use-skyfield-display/use-skyfield-display";

import type {
  UseSettingsRowsParameters,
  UseSettingsRowsResult,
} from "./use-settings-rows.types";

// 🧩 Hook

/**
 * Gives this site's Settings rows: the sky's, under one Skyfield branch off the skyfield, then Notifications.
 */
export function useSettingsRows(
  properties: Readonly<UseSettingsRowsParameters>,
): UseSettingsRowsResult {
  // 🪝 Hooks
  const sky = useDisplaySky();
  const rows = useSkyfieldDisplay({
    isBackdrop: properties.layout !== "skyfield",
    sky,
  });
  const { isOpen, items, onClose, onPick, picked } = useNotificationsRow(rows);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isOpen, items, onClose, onPick, picked };
}
