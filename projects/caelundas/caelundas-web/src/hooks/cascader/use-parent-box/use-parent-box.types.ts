import type { KeyboardEvent } from "react";

// 🏷️ Types

/**
 * Styles and labels a branch's parent box and keeps its keys.
 */
export interface UseParentBoxResult {
  /**
   * Keeps Enter and Space on the box.
   */
  keepKey: (event: KeyboardEvent) => void;
  /**
   * The box's classes: its shape, its fill: solid when ticked.
   */
  toBoxClassName: (
    state: "checked" | "empty",
    context: Readonly<{ disabled: boolean; radio: boolean }>,
  ) => string;
  /**
   * The attributes of a box that cannot be pressed: disabled.
   */
  toBoxDisabled: (disabled: boolean) => {
    "aria-disabled": true | undefined;
    tabIndex: number;
  };
  /**
   * What the box says: it picks its parent.
   */
  toBoxLabel: (name: string) => string;
  // TODO: Declare what the hook returns.
}
