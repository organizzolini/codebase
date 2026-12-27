import type { FocusEvent, KeyboardEvent, MouseEvent } from "react";

// 🏷️ Types

/** Whether the row links. */
export interface UseQueryOptionHandlersOptions {
  isLink: boolean;
}

/** A row's event handlers. */
export interface UseQueryOptionHandlersResult {
  onClick: (event: MouseEvent<HTMLElement>) => void;
  onFocus: (event: FocusEvent<HTMLElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
