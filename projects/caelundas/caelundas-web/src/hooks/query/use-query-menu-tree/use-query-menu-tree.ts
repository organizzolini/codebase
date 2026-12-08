import { useQueryMenuBox } from "./hooks/use-query-menu-box/use-query-menu-box";
import { useQueryMenuItems } from "./hooks/use-query-menu-items/use-query-menu-items";
import { useQueryMenuKeys } from "./hooks/use-query-menu-keys/use-query-menu-keys";
import { useQueryMenuPress } from "./hooks/use-query-menu-press/use-query-menu-press";

import type { UseQueryMenuTreeResult } from "./use-query-menu-tree.types";

// 🧩 Hook

/**
 * Gives how a menu's tree finds, keeps, opens, picks and draws its rows, and keys its parent boxes.
 */
export function useQueryMenuTree(): UseQueryMenuTreeResult {
  // 🪝 Hooks
  const box = useQueryMenuBox();
  const items = useQueryMenuItems();
  const keys = useQueryMenuKeys();
  const press = useQueryMenuPress();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...box, ...items, ...keys, ...press };
}
