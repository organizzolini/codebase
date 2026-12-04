import type { IconName } from "lucide-react/dynamic";

// 🏷️ Types

/**
 * Tells whether a name is one of the tag icons.
 */
export interface UseIconNameResult {
  /**
   * Whether lucide has an icon of this name.
   */
  isIconName: (name: string) => name is IconName;
  // TODO: Declare what the hook returns.
}
