import type { LayoutGroupPlaceholderShape } from "./layout-group-placeholder.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The classes that size each shape of stand-in.
 */
export const SHAPE_CLASS_NAMES: Record<LayoutGroupPlaceholderShape, string> = {
  card: "h-24 w-full rounded-lg",
  pill: "h-6.5 w-28 rounded-full",
  row: "h-9 w-full",
};
