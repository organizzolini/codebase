import { DERIVED_GROUP_ICONS } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";

import type { UseLevelIconsResult } from "./use-level-icons.types";

// 🧩 Hook

/**
 * Names the icon of each grouping level's field.
 */
export function useLevelIcons(): UseLevelIconsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getLevelIcons };
}

// 🔏 Private Functions

/**
 * The icon of each grouping level's field, for a derived field such as a period.
 */
function getLevelIcons(levelsKey: string): (string | undefined)[] {
  const derived = new Map(Object.entries(DERIVED_GROUP_ICONS));
  const icons: (string | undefined)[] = [];

  for (const field of levelsKey === "" ? [] : levelsKey.split("|")) {
    icons.push(derived.get(field));
  }

  return icons;
}
