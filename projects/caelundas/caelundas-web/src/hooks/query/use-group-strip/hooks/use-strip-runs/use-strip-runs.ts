import { use, useMemo } from "react";

import { TableGroupsContext } from "../../../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.constants";
import { DEFAULT_GROUP_LABEL } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import { useGroupTags } from "../../../use-event-groups/hooks/use-group-tags/use-group-tags";
import { useGroupStrip } from "../../use-group-strip";
import { usePickedGroups } from "../use-picked-groups/use-picked-groups";

import { useRunNodes } from "./hooks/use-run-nodes/use-run-nodes";
import { useRunText } from "./hooks/use-run-text/use-run-text";

import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { GroupRun } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseStripRunsResult } from "./use-strip-runs.types";

// 🧩 Hook

/**
 * Gathers a grouping into runs of chips and labels them.
 */
export function useStripRuns(): UseStripRunsResult {
  // 🪝 Hooks

  const {
    collectRunTags,
    findRunNodes,
    flattenGroupRuns,
    toGroupRuns,
    toRunLevels,
  } = useRunNodes();

  const { hasGroupRows } = useGroupStrip();

  const { summarizeTags } = useGroupTags();

  const { iconGroupRun, pathGroupRun } = useRunText({
    collectRunTags,
    findRunNodes,
    summarizeTags,
  });

  const { listPickedGroups } = usePickedGroups();
  const { state } = use(TableGroupsContext);

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The name a run's chip shows: its tags' name or count.
     */
    const labelGroupRun = (
      run: GroupRun,
      fields: readonly EventGroupField[],
    ): string => {
      const field = fields.find((candidate) => candidate.id === run.field);
      const names = findRunNodes(run, field).map((node) => node.name);
      const tags = collectRunTags(run);
      const picked =
        field !== undefined && tags.length > 0
          ? summarizeTags(field, tags)
          : undefined;

      if (picked !== undefined) {
        names.push(picked.label);
      }

      return names.length === 0
        ? (field?.label ?? run.field)
        : names.join(", ");
    };
    /**
     * The names of the chips the strip draws.
     */
    const listGroupChipNames = (
      chips: Readonly<{
        fields: readonly EventGroupField[];
        isDefaultGrouping: boolean;
        runs: readonly GroupRun[];
        view: CalendarViewName;
      }>,
    ): string[] => {
      const names = chips.isDefaultGrouping ? [DEFAULT_GROUP_LABEL] : [];
      const picked = hasGroupRows(chips.view) ? listPickedGroups(state) : [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const run of chips.isDefaultGrouping ? [] : chips.runs) {
        names.push(labelGroupRun(run, chips.fields));
      }

      for (const group of picked) {
        names.push(group.label);
      }

      return names;
    };

    return {
      flattenGroupRuns,
      iconGroupRun,
      labelGroupRun,
      listGroupChipNames,
      pathGroupRun,
      toGroupRuns,
      toRunLevels,
    };
  }, [
    hasGroupRows,
    summarizeTags,
    listPickedGroups,
    toRunLevels,
    toGroupRuns,
    findRunNodes,
    collectRunTags,
    flattenGroupRuns,
    pathGroupRun,
    iconGroupRun,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
