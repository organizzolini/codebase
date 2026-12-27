import { useCallback } from "react";

import { isOfferedGroup } from "../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { PERIODS_BY_SLUG } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { defaultGroup } from "../../../../../../../query-bar/query-string.utilities";
import { useEventQueryAttributes } from "../use-event-query-attributes/use-event-query-attributes";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";

import type {
  CalendarEventRecord,
  LevelsGrouping,
} from "../../../../../../../calendar-frame/events-api.types";
import type { DerivedPeriodId } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  EventQueryItem,
  EventQuerySections,
  EventQueryValue,
} from "../../event-menu.types";
import type { UseEventQueryGroupResult } from "./use-event-query-group.types";

// 🧩 Hook

/**
 * Gives the Group by choices of an event: its attributes and periods, each appending or moving a level.
 */
export function useEventQueryGroup(): UseEventQueryGroupResult {
  // 🪝 Hooks
  const { buildAttributeItems } = useEventQueryAttributes();
  const { formatPeriodValue, listEventAttributes } = useEventQueryMenu();

  // 🏗 Setup

  // 💪 Handlers
  const buildGroupSections = useCallback(
    (
      event: Readonly<CalendarEventRecord>,
      query: Readonly<EventQueryValue>,
    ): EventQuerySections => {
      const { fields, isDefaultGrouping, layout, onGroupingChange } = query;
      // The default ticks its fields, so a change edits that list.
      const grouping = isDefaultGrouping
        ? defaultGroup(fields)
        : query.grouping;
      const sections: EventQuerySections = {
        attributes: [],
        timings: [],
      };
      const select = (id: string) => (): void => {
        onGroupingChange(id, (held) => moveToEnd(held, id));
      };
      // A level is a whole attribute, never one of its values.
      sections.attributes = buildAttributeItems(
        listEventAttributes(event, fields).filter(
          ({ value }) => value === undefined,
        ),
        {
          describe: (attribute) => ({
            checked: grouping.levels.includes(attribute.id),
            id: attribute.id,
            onSelect: select(attribute.id),
          }),
          isEnabled: (attribute) => attribute.field.menus.isGroupable,
        },
      );

      for (const field of fields) {
        const { eventField, id, menuLabel } = field;

        const period = PERIODS_BY_SLUG.get(id);

        // Every date group has a period, and no attribute does.
        if (!period || !eventField || !isOfferedGroup(id, layout)) continue;

        const item: EventQueryItem = {
          checked: grouping.levels.includes(id),
          detail: detailDerivedGroup(
            event,
            { edge: eventField.slug, period },
            formatPeriodValue,
          ),
          icon: field.icon,
          id,
          label: `${eventField.name} · ${menuLabel ?? field.label}`,
          onSelect: select(id),
        };

        sections.timings.push(item);
      }

      return sections;
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { buildGroupSections };
}

// 🔏 Private Functions

/**
 * A period's detail: its moment's period.
 */
function detailDerivedGroup(
  event: Readonly<CalendarEventRecord>,
  group: Readonly<{ edge: string; period: DerivedPeriodId }>,
  formatPeriodValue: ReturnType<typeof useEventQueryMenu>["formatPeriodValue"],
): string {
  const moment = group.edge === "end" ? event.end : event.start;

  return formatPeriodValue(moment, event.timezone, group.period);
}

/** The grouping with a level made the innermost. */
function moveToEnd({ levels }: LevelsGrouping, id: string): LevelsGrouping {
  return { levels: [...levels.filter((held) => held !== id), id] };
}
