import {
  use,
  useEffect,
  useMemo,
  useReducer,
  useRef as useReference,
} from "react";

import { getRangeDates } from "../../../../../../../components/calendar/events-calendar/components/calendar-days/calendar-days.utilities";
import {
  INITIAL_TABLE_GROUPS,
  TableGroupsContext,
} from "../../../../../../../components/layouts/table/components/table-groups-provider/table-groups-provider.constants";
import { reduceTableGroups } from "../../../../../../../components/layouts/table/components/table-groups-provider/table-groups-provider.utilities";
import {
  getLevelIcons,
  keepListedGroups,
  listFirstPath,
  listGroupIds,
  listGroupLevels,
  toResetKey,
} from "../../../../../../../components/layouts/table/table-groups.utilities";
import { toTableRows } from "../../../../../../../components/layouts/table/table.utilities";
import { buildEventGroups } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities";
import { useEventGroupTree } from "../../../../../../group-strip/use-event-group-tree/use-event-group-tree";

import { ID_SEPARATOR } from "./use-table-rows.constants";

import type {
  UseTableRowsOptions,
  UseTableRowsResult,
} from "./use-table-rows.types";

// 🧩 Hook

/**
 * The table's rows, grouped and sorted, with handlers to open, close and load more of a group.
 */
export function useTableRows(
  options: Readonly<UseTableRowsOptions>,
): UseTableRowsResult {
  const {
    anchor,
    events,
    fields,
    firstPosition,
    grouping,
    groupOrder,
    lastDay,
    sort,
    timeZone,
  } = options;

  // 🪝 Hooks
  const shared = use(TableGroupsContext);
  const { orderEventGroups } = useEventGroupTree();
  const seenKey = useReference<null | string>(null);
  const [own, dispatchOwn] = useReducer(
    reduceTableGroups,
    INITIAL_TABLE_GROUPS,
  );
  // The API cut the page, sorted its events and counted its groups: only the page's groups stay, in its order and with its counts.
  const groups = useMemo(
    () =>
      orderEventGroups(
        keepListedGroups(
          buildEventGroups(events, grouping, fields),
          groupOrder,
        ),
        groupOrder,
      ),
    [events, fields, groupOrder, grouping, orderEventGroups],
  );
  const { idsKey, levelsKey, pathKey, resetKey, tiersKey } = useMemo(() => {
    const ids = listGroupIds(groups).join(ID_SEPARATOR);

    return {
      idsKey: ids,
      levelsKey: grouping.map((level) => level.field).join("|"),
      pathKey: listFirstPath(groups).join(ID_SEPARATOR),
      resetKey: toResetKey({
        ...getRangeDates(anchor, lastDay),
        anchor,
        grouping,
        idsKey: ids,
        listed: events,
        sort,
        timeZone,
      }),
      tiersKey: listGroupLevels(groups).join(ID_SEPARATOR),
    };
  }, [anchor, events, grouping, groups, lastDay, sort, timeZone]);
  // The ids as lists again, made anew only when they differ, so the reset below fires on a real change and not on every new array.
  const { firstPath, groupIds, groupLevels, levelIcons } = useMemo(
    () => ({
      firstPath: pathKey === "" ? [] : pathKey.split(ID_SEPARATOR),
      groupIds: idsKey === "" ? [] : idsKey.split(ID_SEPARATOR),
      groupLevels:
        tiersKey === "" ? [] : tiersKey.split(ID_SEPARATOR).map(Number),
      levelIcons: getLevelIcons(levelsKey),
    }),
    [idsKey, levelsKey, pathKey, tiersKey],
  );

  // 🏗 Setup
  const { dispatch, state } = shared.provided
    ? shared
    : { dispatch: dispatchOwn, state: own };
  const rows = useMemo(
    () =>
      toTableRows(groups, events, {
        expanded: state.expanded,
        firstPosition,
        isOrdered: true,
        limits: state.limits,
      }),
    [events, firstPosition, groups, state.expanded, state.limits],
  );

  // 💪 Handlers
  const handlers = useMemo(
    () => ({
      more: (listId: string, shown: number) => {
        dispatch({ listId, shown, type: "more" });
      },
      toggle: (id: string) => {
        dispatch({ id, type: "toggle" });
      },
    }),
    [dispatch],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    // The table's first groups, or the same data again, keep what is open: a metric layout may have opened groups on these very ids.
    const isSameData = seenKey.current === null || seenKey.current === resetKey;

    seenKey.current = resetKey;
    dispatch({
      firstPath,
      groupIds,
      groupLevels,
      type: isSameData ? "register" : "reset",
    });
    // The key is the data by value; the ids come from the same data.
  }, [dispatch, firstPath, groupIds, groupLevels, resetKey, seenKey]);

  // 🎁 Result
  return { levelIcons, more: handlers.more, rows, toggle: handlers.toggle };
}
