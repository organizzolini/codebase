import { ArrowDown, ArrowUp } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The sort items of a header's menu, one for each direction.
 */
export const SORT_ITEMS = [
  { direction: "ASCENDING", Icon: ArrowUp, label: "Sort ascending" },
  { direction: "DESCENDING", Icon: ArrowDown, label: "Sort descending" },
] as const;
