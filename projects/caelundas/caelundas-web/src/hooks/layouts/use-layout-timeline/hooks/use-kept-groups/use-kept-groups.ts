import { useState } from "react";

import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { UseKeptGroupsResult } from "./use-kept-groups.types";

// 🧩 Hook

/**
 * Keeps the groups last read while a changed query reads its top level again, so what draws them stays mounted and in place; none until the first read.
 */
export function useKeptGroups(
  read: null | readonly LoadedGroup[],
): UseKeptGroupsResult {
  // 🪝 Hooks
  const [groups, setGroups] = useState(read);

  // 🏗 Setup
  if (read !== null && read !== groups) {
    setGroups(read);
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groups: read ?? groups };
}
