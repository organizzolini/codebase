import { useMemo } from "react";

import type { GroupRun } from "../../../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type { EventGroupField } from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  UseRunTextProperties,
  UseRunTextResult,
} from "./use-run-text.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Writes a run's tooltip path and icon.
 */
export function useRunText(
  properties: Readonly<UseRunTextProperties>,
): UseRunTextResult {
  // 🪝 Hooks
  const { collectRunTags, findRunNodes, summarizeTags } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A run's whole name for its tooltip: its field's label.
     */
    const pathGroupRun = (
      run: GroupRun,
      fields: readonly EventGroupField[],
    ): string => {
      const field = fields.find((candidate) => candidate.id === run.field);
      const label = field?.label ?? run.field;
      const names = findRunNodes(run, field).map((node) => node.name);

      const tags = collectRunTags(run);

      if (field !== undefined && tags.length > 0) {
        names.push(...summarizeTags(field, tags).names);
      }

      return names.length === 0 ? label : `${label} › ${names.join(", ")}`;
    };
    /**
     * The symbol leading a run's chip.
     */
    const iconGroupRun = (
      run: GroupRun,
      fields: readonly EventGroupField[],
    ): ReactNode => {
      const field = fields.find((candidate) => candidate.id === run.field);
      const tags = collectRunTags(run);
      const picked =
        field !== undefined && tags.length > 0
          ? summarizeTags(field, tags)
          : undefined;

      return picked?.icon ?? findRunNodes(run, field)[0]?.icon ?? field?.icon;
    };

    return { iconGroupRun, pathGroupRun };
  }, [findRunNodes, collectRunTags, summarizeTags]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
