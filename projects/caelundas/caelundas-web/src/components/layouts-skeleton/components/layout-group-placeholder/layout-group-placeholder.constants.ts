import type { LayoutGroupPlaceholderProperties } from "./layout-group-placeholder";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The classes that size each shape of stand-in.
 */
export const SHAPE_CLASS_NAMES: Record<
  LayoutGroupPlaceholderProperties["shape"],
  string
> = {
  card: "h-24 w-full rounded-lg",
  pill: "h-6.5 w-28 rounded-full",
  row: "h-9 w-full",
};
