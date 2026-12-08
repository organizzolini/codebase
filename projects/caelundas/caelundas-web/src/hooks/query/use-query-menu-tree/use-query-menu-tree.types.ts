import type { UseQueryMenuBoxResult } from "./hooks/use-query-menu-box/use-query-menu-box.types";
import type { UseQueryMenuItemsResult } from "./hooks/use-query-menu-items/use-query-menu-items.types";
import type { UseQueryMenuKeysResult } from "./hooks/use-query-menu-keys/use-query-menu-keys.types";
import type { UseQueryMenuPressResult } from "./hooks/use-query-menu-press/use-query-menu-press.types";

// 🏷️ Types

/**
 * What a menu's tree reads: its items, keys, picks and boxes.
 */
export interface UseQueryMenuTreeResult
  extends
    UseQueryMenuBoxResult,
    UseQueryMenuItemsResult,
    UseQueryMenuKeysResult,
    UseQueryMenuPressResult {
  // Every member is one of those its four hooks give, by name.
}
