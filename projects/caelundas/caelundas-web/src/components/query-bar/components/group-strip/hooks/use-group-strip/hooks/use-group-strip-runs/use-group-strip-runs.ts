import { useCallback } from "react";

import { useEventGroupTags } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags";
import { useFacetMenu } from "../../../../../../../layouts/components/layout-sections/components/layout-database-table/components/table-head-strip/hooks/use-facet-menu/use-facet-menu";
import { useGroupLevels } from "../../../../../../hooks/use-group-levels/use-group-levels";
import { DEFAULT_GROUP_LABEL } from "../../../use-group-query/event-groups.constants";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { GroupRun } from "../../../../group-strip.types";
import type {
  EventGroupField,
  GroupNodeOption,
} from "../../../use-group-query/event-groups.types";
import type { UseGroupStripRunsResult } from "./use-group-strip-runs.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives what the Group strip says of its runs of levels: their facets' names, icons and paths.
 */
export function useGroupStripRuns(): UseGroupStripRunsResult {
  // 🪝 Hooks
  const { summarizeTags } = useEventGroupTags();
  const { getCollapseHandlers, toGroupValue } = useGroupLevels();
  const { moveListItem } = useFacetMenu();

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
  const listGroupFacetNames = useCallback(
    (
      facets: Readonly<{
        fields: readonly EventGroupField[];
        isDefaultGrouping: boolean;
        runs: readonly GroupRun[];
      }>,
    ): string[] => {
      const names = facets.isDefaultGrouping ? [DEFAULT_GROUP_LABEL] : [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const run of facets.isDefaultGrouping ? [] : facets.runs) {
        names.push(labelGroupRun(run, facets.fields));
      }

      return names;
    },
    [labelGroupRun],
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

      // A tag named as its root adds nothing to the path: Body, not Body › Body.
      const rest = names.filter((name) => name !== label);

      return rest.length === 0 ? label : `${label} › ${rest.join(", ")}`;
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
    listGroupFacetNames,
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
