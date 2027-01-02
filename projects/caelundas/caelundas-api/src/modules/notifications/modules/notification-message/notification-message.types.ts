// 🏷️ Types

/** One notification, as a browser shows it. */
export interface PushNotification {
  /** Buttons, where a browser shows any. */
  actions?: { action: string; navigate: string; title: string }[];
  body: string;
  /** What a press opens. */
  navigate: string;
  /** What it replaces: an earlier one with the same tag. */
  tag: string;
  title: string;
}

/** What a query's days are about to do. */
export type RangeWarning = "ends-soon" | "ends-today" | "starts-tomorrow";
