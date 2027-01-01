import type {
  SettingsRows,
  UseSettingsRowsResult,
} from "../../use-settings-rows.types";

// 🏷️ Types

/** The rows Notifications joins. */
export type UseNotificationsRowParameters = SettingsRows;

/** The rows with Notifications among them, and its dialog's state. */
export type UseNotificationsRowResult = UseSettingsRowsResult;
