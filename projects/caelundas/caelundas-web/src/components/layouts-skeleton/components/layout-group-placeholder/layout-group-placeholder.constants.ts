import type { LayoutGroupPlaceholderShape } from "./layout-group-placeholder.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The classes that size each stand-in as the closed child it stands for.
 */
export const SHAPE_CLASS_NAMES: Record<LayoutGroupPlaceholderShape, string> = {
  card: "h-12 w-full rounded-md",
  pill: "h-6 w-28 rounded-md",
  row: "h-9 w-full",
};
