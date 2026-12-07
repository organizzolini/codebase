import { useChipMenu } from "../../../../../../controls/use-chip-menu/use-chip-menu";
import { useGroupStripItems } from "../../../../../../group-strip/use-group-strip-items/use-group-strip-items";
import { useGroupStrip } from "../../../../../../group-strip/use-group-strip/use-group-strip";
import { useTable } from "../../../../../../skyfield/use-table/use-table";

import type { UseSelectPartsResult } from "./use-select-parts.types";

// 🧩 Hook

/**
 * Gives the select parts functions.
 */
export function useSelectParts(): UseSelectPartsResult {
  // 🪝 Hooks
  const { resolveColumns } = useTable();
  const { moveListItem } = useChipMenu();
  const { createGroupItems } = useGroupStrip();
  const { isOfferedRow } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { createGroupItems, isOfferedRow, moveListItem, resolveColumns };
}
