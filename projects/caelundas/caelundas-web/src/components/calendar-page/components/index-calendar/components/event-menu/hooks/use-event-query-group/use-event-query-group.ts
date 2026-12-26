import { useCallback } from "react";

import {
  isOfferedGroup,
  listLevelKeys,
} from "../../../../../../../query-bar/hooks/use-group-query/event-group-layouts.utilities";
import { PERIODS_BY_SLUG } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { defaultGroup } from "../../../../../../../query-bar/query-string.utilities";
import { useEventQueryAttributes } from "../use-event-query-attributes/use-event-query-attributes";
import { useEventQueryMenu } from "../use-event-query-menu/use-event-query-menu";

import type {
  CalendarEventRecord,
  LevelsGrouping,
} from "../../../../../../../calendar-frame/events-api.types";
import type {
  DerivedPeriodId,
  EventGroupField,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type {
  EventQueryAttribute,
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
      const ticked = listLevelKeys(grouping).flat();
      const sections: EventQuerySections = {
        attributes: [],
        timings: [],
      };
      const select = (id: string) => (): void => {
        onGroupingChange(moveToEnd(grouping, id, fields));
      };
      sections.attributes = buildAttributeItems(
        listEventAttributes(event, fields),
        {
          describe: (attribute) => ({
            checked: ticked.includes(attribute.id),
            count: countAttribute(attribute, ticked),
            id: attribute.id,
            onSelect: select(attribute.id),
          }),
          isEnabled: isAttributeGroupable,
        },
      );

      for (const field of fields) {
        const { eventField, id, menuLabel } = field;

        const period = PERIODS_BY_SLUG.get(id);

        // Every date group has a period, and no attribute does.
        if (!period || !eventField || !isOfferedGroup(id, layout)) continue;

        const item: EventQueryItem = {
          checked: ticked.includes(id),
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
 * A field's count: how many of its values are ticked over all of them; none for a value.
 */
function countAttribute(
  attribute: Readonly<EventQueryAttribute>,
  ticked: readonly string[],
): EventQueryItem["count"] {
  if (attribute.value !== undefined) {
    return undefined;
  }

  let picked = 0;

  for (const value of attribute.field.values) {
    picked += ticked.includes(value.id) ? 1 : 0;
  }

  return { picked, total: attribute.field.values.length };
}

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

/**
 * Whether a grouping takes the attribute: its field or value is not kept out of the Group menu.
 */
function isAttributeGroupable(
  attribute: Readonly<EventQueryAttribute>,
): boolean {
  return attribute.value === undefined
    ? attribute.field.menus.isGroupable
    : attribute.value.isGroupable;
}

/**
 * The grouping with a pick made the innermost level: a value takes its field's other headings along, and a field replaces them.
 */
function moveToEnd(
  { filters = [], levels }: LevelsGrouping,
  id: string,
  fields: readonly EventGroupField[],
): LevelsGrouping {
  const field = fields.find(
    ({ id: fieldId, values }) =>
      fieldId === id || values.some((value) => value.id === id),
  );
  const level = field?.id ?? id;
  const prefix = `${level}/`;
  const others = filters.filter((filter) => !filter.startsWith(prefix));
  const picks =
    level === id
      ? []
      : [
          ...filters.filter(
            (filter) =>
              filter.startsWith(prefix) && filter !== `${prefix}${id}`,
          ),
          `${prefix}${id}`,
        ];
  const headings = [...others, ...picks];

  return {
    ...(headings.length === 0 ? {} : { filters: headings }),
    levels: [...levels.filter((held) => held !== level), level],
  };
}
