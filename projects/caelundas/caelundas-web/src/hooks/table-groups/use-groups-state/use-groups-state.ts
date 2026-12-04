import { use, useReducer } from "react";

import {
  INITIAL_TABLE_GROUPS,
  TableGroupsContext,
} from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.constants";
import { useTableGroupsReducer } from "../use-table-groups-reducer/use-table-groups-reducer";

import type { UseGroupsStateResult } from "./use-groups-state.types";

// 🧩 Hook

/**
 * Holds the state of the groups shown: the provider's shared state when there is one, else one of its own.
 */
export function useGroupsState(): UseGroupsStateResult {
  // 🪝 Hooks
  const { reduceTableGroups } = useTableGroupsReducer();
  const shared = use(TableGroupsContext);
  const [own, dispatchOwn] = useReducer(
    reduceTableGroups,
    INITIAL_TABLE_GROUPS,
  );

  // 🏗 Setup
  const { dispatch, state } = shared.provided
    ? shared
    : { dispatch: dispatchOwn, state: own };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { dispatch, state };
}
