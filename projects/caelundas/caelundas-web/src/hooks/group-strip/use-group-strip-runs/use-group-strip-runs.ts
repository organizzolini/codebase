import { useCallback } from "react";

import { DEFAULT_GROUP_LABEL } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { useChipMenu } from "../../controls/use-chip-menu/use-chip-menu";
import { usePickedGroupChips } from "../../controls/use-picked-group-chips/use-picked-group-chips";
import { useEventGroupTags } from "../use-event-group-tags/use-event-group-tags";
import { useGroupStrip } from "../use-group-strip/use-group-strip";

import type { TableGroupsState } from "../../../components/layouts/table/components/table-groups-provider/table-groups-provider.types";
import type {
  EventGroupField,
  GroupNodeOption,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupRun } from "../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";
import type { UseGroupStripRunsResult } from "./use-group-strip-runs.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives what the Group strip says of its runs of levels: their chips' names, icons and paths.
 */
export function useGroupStripRuns(): UseGroupStripRunsResult {
  // 🪝 Hooks
  const { summarizeTags } = useEventGroupTags();
  const { getCollapseHandlers, hasGroupRows, toGroupValue } = useGroupStrip();
  const { moveListItem } = useChipMenu();
  const { listPickedGroups } = usePickedGroupChips();

  // 🏗 Setup

  // 💪 Handlers
  const iconGroupRun = useCallback(
    (run: GroupRun, fields: readonly EventGroupField[]): ReactNode => {
      const field = fields.find((candidate) => candidate.id === run.field);
      const tags = collectRunTags(run);
      const picked =
        field !== undefined && tags.length > 0
          ? summarizeTags(field, tags)
          : undefined;

      return picked?.icon ?? findRunNodes(run, field)[0]?.icon ?? field?.icon;
    },
    [summarizeTags],
  );
  const labelGroupRun = useCallback(
    (run: GroupRun, fields: readonly EventGroupField[]): string => {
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
    },
    [summarizeTags],
  );
  const listGroupChipNames = useCallback(
    (
      chips: Readonly<{
        fields: readonly EventGroupField[];
        isDefaultGrouping: boolean;
        layout: LayoutName;
        runs: readonly GroupRun[];
        state: Pick<TableGroupsState, "groupIds" | "picked">;
      }>,
    ): string[] => {
      const names = chips.isDefaultGrouping ? [DEFAULT_GROUP_LABEL] : [];
      const picked = hasGroupRows(chips.layout)
        ? listPickedGroups(chips.state)
        : [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const run of chips.isDefaultGrouping ? [] : chips.runs) {
        names.push(labelGroupRun(run, chips.fields));
      }

      for (const group of picked) {
        names.push(group.label);
      }

      return names;
    },
    [hasGroupRows, labelGroupRun, listPickedGroups],
  );
  const pathGroupRun = useCallback(
    (run: GroupRun, fields: readonly EventGroupField[]): string => {
      const field = fields.find((candidate) => candidate.id === run.field);
      const label = field?.label ?? run.field;
      const names = findRunNodes(run, field).map((node) => node.name);

      const tags = collectRunTags(run);

      if (field !== undefined && tags.length > 0) {
        names.push(...summarizeTags(field, tags).names);
      }

      return names.length === 0 ? label : `${label} › ${names.join(", ")}`;
    },
    [summarizeTags],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    flattenGroupRuns,
    getCollapseHandlers,
    iconGroupRun,
    labelGroupRun,
    listGroupChipNames,
    moveListItem,
    pathGroupRun,
    toGroupRuns,
    toGroupValue,
    toRunLevels,
  };
}

// 🔏 Private Functions

/**
 * The tags the levels of a run pick.
 */
function collectRunTags(run: GroupRun): string[] {
  const tags: string[] = [];

  for (const level of run.levels) {
    tags.push(...(level.tags ?? []));
  }

  return tags;
}

/**
 * The tags a run groups by the children of, in the run's order.
 */
function findRunNodes(
  run: GroupRun,
  field: EventGroupField | undefined,
): GroupNodeOption[] {
  const nodes: GroupNodeOption[] = [];

  for (const level of run.levels) {
    const node = field?.nodes.find(
      (candidate) => candidate.id === level.parent,
    );

    if (node !== undefined) {
      nodes.push(node);
    }
  }

  return nodes;
}

/**
 * The levels again, from runs.
 */
function flattenGroupRuns(runs: readonly GroupRun[]): EventGroupLevelInput[] {
  const levels: EventGroupLevelInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const run of runs) {
    levels.push(...run.levels);
  }

  return levels;
}

/**
 * Gathers a grouping's consecutive levels of one field into runs, in order.
 */
function toGroupRuns(grouping: readonly EventGroupLevelInput[]): GroupRun[] {
  const runs: GroupRun[] = [];

  for (const level of grouping) {
    const last = runs.at(-1);

    if (last?.field === level.field) {
      last.levels.push(level);
    } else {
      runs.push({ field: level.field, levels: [level] });
    }
  }

  return runs;
}

/**
 * The grouping's level indexes each run covers, in the runs' order.
 */
function toRunLevels(runs: readonly GroupRun[]): number[][] {
  const covered: number[][] = [];
  let next = 0;

  for (const run of runs) {
    const indexes: number[] = [];

    for (const _level of run.levels) {
      indexes.push(next);
      next += 1;
    }

    covered.push(indexes);
  }

  return covered;
}
