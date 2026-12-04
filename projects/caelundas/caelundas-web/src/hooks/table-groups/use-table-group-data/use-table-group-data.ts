import { useMemo } from "react";

import {
  createTagRanks,
  sortListedEvents,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-sort.utilities";
import {
  buildEventGroups,
  sortEventGroups,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.utilities";
import { useTableNavigation } from "../../table/use-table-navigation/use-table-navigation";
import { ID_SEPARATOR } from "../../table/use-table-rows/use-table-rows.constants";
import { useRowColumns } from "../../timeline/use-row-columns/use-row-columns";
import { useGroupIds } from "../use-group-ids/use-group-ids";

import type { UseTableRowsOptions } from "../../table/use-table-rows/use-table-rows.types";
import type { UseTableGroupDataResult } from "./use-table-group-data.types";

// 🧩 Hook

/**
 * Groups and sorts the table's events in range, and names the groups by their ids.
 */
export function useTableGroupData(
  options: Readonly<UseTableRowsOptions>,
): UseTableGroupDataResult {
  const { anchor, dayCount, events, facets, fields, grouping, sort, timeZone } =
    options;

  // 🪝 Hooks
  const { listFirstPath, listGroupIds, listGroupLevels, toResetKey } =
    useGroupIds();
  const { listTableEvents } = useTableNavigation();
  const { getLevelIcons } = useRowColumns();

  // 🏗 Setup
  const { groups, listed } = useMemo(() => {
    const inRange = listTableEvents({ anchor, dayCount, events, timeZone });
    const ranks = createTagRanks(facets);
    const sorted = sortEventGroups(
      buildEventGroups(inRange, grouping, fields),
      sort,
      ranks,
    );

    return {
      groups: sorted,
      listed: sortListedEvents(inRange, sort, ranks),
    };
  }, [
    anchor,
    dayCount,
    events,
    facets,
    fields,
    grouping,
    listTableEvents,
    sort,
    timeZone,
  ]);
  const { idsKey, levelsKey, pathKey, resetKey, tiersKey } = useMemo(() => {
    const ids = listGroupIds(groups).join(ID_SEPARATOR);

    return {
      idsKey: ids,
      levelsKey: grouping.map((level) => level.field).join("|"),
      pathKey: listFirstPath(groups).join(ID_SEPARATOR),
      resetKey: toResetKey({
        anchor,
        dayCount,
        grouping,
        idsKey: ids,
        listed,
        sort,
        timeZone,
      }),
      tiersKey: listGroupLevels(groups).join(ID_SEPARATOR),
    };
  }, [
    anchor,
    dayCount,
    grouping,
    groups,
    listFirstPath,
    listGroupIds,
    listGroupLevels,
    listed,
    sort,
    timeZone,
    toResetKey,
  ]);
  // The ids as lists again, made anew only when they differ, so the reset fires on a real change and not on every new array.
  const { firstPath, groupIds, groupLevels, levelIcons } = useMemo(
    () => ({
      firstPath: pathKey === "" ? [] : pathKey.split(ID_SEPARATOR),
      groupIds: idsKey === "" ? [] : idsKey.split(ID_SEPARATOR),
      groupLevels:
        tiersKey === "" ? [] : tiersKey.split(ID_SEPARATOR).map(Number),
      levelIcons: getLevelIcons(levelsKey),
    }),
    [getLevelIcons, idsKey, levelsKey, pathKey, tiersKey],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    firstPath,
    groupIds,
    groupLevels,
    groups,
    levelIcons,
    listed,
    resetKey,
  };
}
