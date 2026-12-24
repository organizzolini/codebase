import { useCallback } from "react";

import { useEventGroupTags } from "../../../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags";
import { useFacetMenu } from "../../../../../../hooks/use-facet-menu/use-facet-menu";
import { useGroupLevels } from "../../../../../../hooks/use-group-levels/use-group-levels";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { UseGroupStripLevelsResult } from "./use-group-strip-levels.types";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives what the Group strip says of its levels: their facets' names, icons and paths.
 */
export function useGroupStripLevels(): UseGroupStripLevelsResult {
  // 🪝 Hooks
  const { summarizeTags } = useEventGroupTags();
  const { getCollapseHandlers, toGroupValue } = useGroupLevels();
  const { moveListItem } = useFacetMenu();

  // 🏗 Setup

  // 💪 Handlers
  const summarizeLevel = useCallback(
    (level: EventGroupLevelInput, fields: readonly EventGroupField[]) => {
      const field = fields.find((candidate) => candidate.id === level.field);
      const tags = level.tags ?? [];
      const picked =
        field !== undefined && tags.length > 0
          ? summarizeTags(field, tags)
          : undefined;

      return { field, picked };
    },
    [summarizeTags],
  );
  const iconStripLevel = useCallback(
    (
      level: EventGroupLevelInput,
      fields: readonly EventGroupField[],
    ): ReactNode => {
      const { field, picked } = summarizeLevel(level, fields);

      return picked?.icon ?? field?.icon;
    },
    [summarizeLevel],
  );
  const labelStripLevel = useCallback(
    (
      level: EventGroupLevelInput,
      fields: readonly EventGroupField[],
    ): string => {
      const { field, picked } = summarizeLevel(level, fields);

      return picked?.label ?? field?.label ?? level.field;
    },
    [summarizeLevel],
  );
  const listGroupFacetNames = useCallback(
    (
      facets: Readonly<{
        fields: readonly EventGroupField[];
        grouping: readonly EventGroupLevelInput[];
      }>,
    ): string[] => {
      const names: string[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const level of facets.grouping) {
        names.push(labelStripLevel(level, facets.fields));
      }

      return names;
    },
    [labelStripLevel],
  );
  const pathStripLevel = useCallback(
    (
      level: EventGroupLevelInput,
      fields: readonly EventGroupField[],
    ): string => {
      const { field, picked } = summarizeLevel(level, fields);
      const label = field?.label ?? level.field;
      // A value named as its field adds nothing: Twilight, not Twilight › Twilight.
      const rest = (picked?.names ?? []).filter((name) => name !== label);

      return rest.length === 0 ? label : `${label} › ${rest.join(", ")}`;
    },
    [summarizeLevel],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getCollapseHandlers,
    iconStripLevel,
    labelStripLevel,
    listGroupFacetNames,
    moveListItem,
    pathStripLevel,
    toGroupValue,
  };
}
