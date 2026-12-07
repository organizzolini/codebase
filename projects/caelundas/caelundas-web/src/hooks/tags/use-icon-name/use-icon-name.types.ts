import type { IconName } from "lucide-react/dynamic";

// 🏷️ Types

/**
 * The lucide icon of a name.
 */
export interface UseIconNameResult {
  /**
   * The icon, or nothing when lucide has none of that name.
   */
  iconName: IconName | undefined;
}
