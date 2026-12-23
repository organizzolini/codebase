import type { FocusEvent, KeyboardEvent, MouseEvent } from "react";

// 🏷️ Types

/** The modifier keys of a click or key. */
export type Modifiers = Record<
  "altKey" | "ctrlKey" | "metaKey" | "shiftKey",
  boolean
>;

/** Whether the row links, and how its menu opens. */
export interface UseQueryOptionHandlersOptions {
  isLink: boolean;
  /** Opens the row's menu on its keys, saying whether the key was one. */
  openMenuFromKey: (event: KeyboardEvent) => boolean;
}

/** A row's event handlers. */
export interface UseQueryOptionHandlersResult {
  onClick: (event: MouseEvent<HTMLElement>) => void;
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
