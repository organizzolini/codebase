import { useMemo } from "react";

import { ALL_TAGS_FIELD } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import { useGroupFields } from "../../../use-event-groups/hooks/use-group-fields/use-group-fields";
import { useFacetMenu } from "../use-facet-menu/use-facet-menu";
import { useStripItems } from "../use-strip-items/use-strip-items";

import type { FacetMenu } from "../../../../../components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.types";
import type {
  RunMenuContext,
  RunMenuDependencies,
  UseRunMenuResult,
} from "./use-run-menu.types";

// 🧩 Hook

/**
 * Builds the menu of a group chip: the whole tree, whose picked row replaces the chip's facet.
 */
export function useRunMenu(
  dependencies: Readonly<RunMenuDependencies>,
): UseRunMenuResult {
  const { replaceGroupRun } = dependencies;

  // 🪝 Hooks
  const { getRootGrouping } = useGroupFields();
  const { createTagsMenu } = useFacetMenu();
  const { isPickedRow, toRowValues, toTaggedIds } = useStripItems();

  // 🏗 Setup

  // 💪 Handlers
  const createRunMenu = useMemo(
    () =>
      (
        indexes: readonly number[],
        value: readonly string[] | undefined,
        context: RunMenuContext,
      ): FacetMenu => {
        const { fields, grouping, isDefaultGrouping, items } = context;
        const defaultValue = getRootGrouping(fields).map(
          (level) => level.field,
        );

        const shown = value ?? defaultValue;

        return createTagsMenu(items, {
          defaultExpanded: [ALL_TAGS_FIELD],
          onPick: (next) => {
            const taggedIds = toTaggedIds(next, shown);
            const picks = taggedIds.filter((id) => !defaultValue.includes(id));

            if (isDefaultGrouping && picks.length === 0) {
              return;
            }

            context.onGroupingChange(
              replaceGroupRun(isDefaultGrouping ? picks : taggedIds, {
                fields,
                grouping,
                levels: indexes,
              }),
            );
          },
          selectable: isPickedRow,
          value: shown,
        });
      },
    [
      createTagsMenu,
      getRootGrouping,
      isPickedRow,
      replaceGroupRun,
      toTaggedIds,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createRunMenu, toRowValues };
}
