import type { LayoutParameters } from "../../layout/use-layout-parameters/use-layout-parameters.types";

// 🏷️ Types

/**
 * The all-day row, colors and symbols the link names.
 */
export type DisplayQueryValue = Pick<
  LayoutParameters,
  "layout.ad" | "layout.colors" | "layout.symbols"
>;

/**
 * The link's display keys, with the handlers that write or clear them.
 */
export interface UseDisplayQueryResult {
  /** Whether the link names none of them, so the defaults stand. */
  isDefault: boolean;
  /** Writes a change over the link in place, so a look never fills the history. */
  onChange: (change: Partial<DisplayQueryValue>) => void;
  /** Clears every display key in place, to the defaults. */
  onReset: () => void;
  /** The display keys the link names. */
  value: DisplayQueryValue;
}
