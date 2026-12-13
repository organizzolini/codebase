import { useEffect, useMemo, useRef as useReference } from "react";

import { listLoadedGroups } from "../use-table-rows/use-table-rows.utilities";

import type { UseGroupRegistrationProperties } from "./use-group-registration.types";

// 🧩 Hook

/**
 * Tells the open groups' state which groups are loaded: the first groups, or the same read again, add to what is open, and a read that differs starts it over.
 */
export function useGroupRegistration(
  properties: Readonly<UseGroupRegistrationProperties>,
): void {
  const { dispatch, groups, query } = properties;

  // 🪝 Hooks
  const seenKey = useReference<null | string>(null);

  // 🏗 Setup
  const queryKey = JSON.stringify(query);
  const { ids, levels } = useMemo(() => listLoadedGroups(groups), [groups]);

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    // A metric layout may have opened groups on these very ids.
    const isSameData = seenKey.current === null || seenKey.current === queryKey;

    seenKey.current = queryKey;
    dispatch({
      firstPath: [],
      groupIds: ids,
      groupLevels: levels,
      type: isSameData ? "register" : "reset",
    });
  }, [dispatch, ids, levels, queryKey, seenKey]);
}
