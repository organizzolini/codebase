import type { KeyboardEvent } from "react";

// 🏷️ Types

/**
 * What a parent row's box says and does with the keyboard.
 */
export interface UseQueryMenuBoxResult {
  /**
   * Keeps Enter and Space on the box, so the list's handler does not act.
   */
  keepKey: (event: KeyboardEvent) => void;
  /**
   * The button's classes: its focus ring, and its gray when disabled.
   */
  toBoxClassName: (
    context: Readonly<{ disabled: boolean; radio: boolean }>,
  ) => string;
  /**
   * The attributes of a box that cannot be pressed, else of one that can.
   */
  toBoxDisabled: (disabled: boolean) => {
    "aria-disabled": true | undefined;
    tabIndex: number;
  };
  /**
   * What the box says: it picks its parent.
   */
  toBoxLabel: (name: string) => string;
}
