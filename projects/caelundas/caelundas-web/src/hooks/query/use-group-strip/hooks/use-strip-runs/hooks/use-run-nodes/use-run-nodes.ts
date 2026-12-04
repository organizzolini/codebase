import { useMemo } from "react";

import type { GroupRun } from "../../../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type {
  EventGroupField,
  EventGroupLevel,
  GroupNodeOption,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseRunNodesResult } from "./use-run-nodes.types";

// 🧩 Hook

/**
 * Splits a grouping into runs and finds their nodes.
 */
export function useRunNodes(): UseRunNodesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The grouping's level indexes each run covers, in the runs' order.
     */
    const toRunLevels = (runs: readonly GroupRun[]): number[][] => {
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
    };
    /**
     * Gathers a grouping's consecutive levels of one field into runs, in order.
     */
    const toGroupRuns = (grouping: readonly EventGroupLevel[]): GroupRun[] => {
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
    };
    /**
     * The tags whose children a run groups by.
     */
    const findRunNodes = (
      run: GroupRun,
      field: EventGroupField | undefined,
    ): GroupNodeOption[] => {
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
    };
    /**
     * The tags the levels of a run pick.
     */
    const collectRunTags = (run: GroupRun): string[] => {
      const tags: string[] = [];

      for (const level of run.levels) {
        tags.push(...(level.tags ?? []));
      }

      return tags;
    };
    /**
     * The levels again, from runs.
     */
    const flattenGroupRuns = (runs: readonly GroupRun[]): EventGroupLevel[] => {
      const levels: EventGroupLevel[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const run of runs) {
        levels.push(...run.levels);
      }

      return levels;
    };

    return {
      collectRunTags,
      findRunNodes,
      flattenGroupRuns,
      toGroupRuns,
      toRunLevels,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
