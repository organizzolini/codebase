import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Offers a chip's menu its reverse item.
 */
export interface UseChipMenuResult {
  /**
   * The icon and name of the Reverse item.
   */
  toReverseItem: (key?: "asc" | "desc" | "none") => {
    icon: ReactNode;
    label: string;
  };
  // TODO: Declare what the hook returns.
}
