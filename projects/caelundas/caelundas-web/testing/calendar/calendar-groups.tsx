import { useCallback, useMemo, useState } from "react";

import { useOpenPlaces } from "../../src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { isOpenAt } from "../../src/components/calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { CalendarGroupsContext } from "../../src/components/layouts/components/layout-calendar/layout-calendar.constants";

import type {
  CalendarEventRecord,
  EventSpan,
  LevelsGrouping,
  LoadedGroup,
} from "../../src/components/calendar-frame/events-api.types";
import type { EventGroupField } from "../../src/components/query-bar/hooks/use-group-query/event-groups.types";
import type { ReactNode } from "react";

const NO_FAILED: ReadonlySet<string> = new Set();
const NO_FIELDS: readonly EventGroupField[] = [];
const NO_GROUPING: LevelsGrouping = { levels: [] };

/** The open groups a harness starts with, and its pill keys. */
export interface CalendarGroupsHarnessProperties {
  children: ReactNode;
  /** The fields that name the groups of loaded events. */
  fields?: readonly EventGroupField[];
  /** The levels the groups are read by. */
  grouping?: LevelsGrouping;
  groups: null | readonly LoadedGroup[];
  /** The ids open to begin with. */
  open?: readonly string[];
  /** The spans the groups count the events running through. */
  spans?: readonly EventSpan[];
}

/** What a loaded group is made of, beyond the label. */
export interface LoadedGroupOptions {
  children?: LoadedGroup[] | null;
  /** The events it has on each day, by day. */
  days?: Readonly<Record<string, number>>;
  /** The events it has read, as an open last-level group does. */
  events?: CalendarEventRecord[] | null;
  level?: number;
  /** The events running through each span, in the spans' order. */
  spanCounts?: readonly number[];
}

/**
 * Gives its children the groups and the open state a calendar layout provides, the open ids toggling as the layout's do.
 */
export function CalendarGroupsHarness(
  properties: Readonly<CalendarGroupsHarnessProperties>,
): ReactNode {
  const {
    children,
    fields = NO_FIELDS,
    grouping = NO_GROUPING,
    groups,
    open = [],
    spans,
  } = properties;
  const { setOpenAt, setPlaces } = useOpenPlaces();
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(open),
  );
  // Stable, as the layout's is, or what opens a bar's places on a change would open them again.
  const changePlaces = useCallback(
    (places: readonly string[], isOpen: boolean, isFilling?: boolean) => {
      setExpanded((previous) =>
        setPlaces(previous, places, { isFilling, isOpen }),
      );
    },
    [setPlaces],
  );
  const value = useMemo(
    () => ({
      colorOf: undefined,
      expanded,
      failed: NO_FAILED,
      fields,
      groupColors: undefined,
      grouping,
      groups,
      setPlaces: changePlaces,
      spans,
      toggle: (place: string, id: string) => {
        setExpanded((previous) =>
          setOpenAt(previous, `${place}${id}`, !isOpenAt(previous, place, id)),
        );
      },
    }),
    [expanded, fields, grouping, groups, changePlaces, setOpenAt, spans],
  );

  return (
    <CalendarGroupsContext value={value}>{children}</CalendarGroupsContext>
  );
}

/**
 * A group the API loaded, with the days it counts and, when given, the events and children read beneath it.
 */
export function createLoadedGroup(
  label: string,
  options: Readonly<LoadedGroupOptions> = {},
): LoadedGroup {
  const {
    children = null,
    days = {},
    events = null,
    level = 0,
    spanCounts,
  } = options;

  return {
    children,
    count: Object.values(days).reduce((sum, count) => sum + count, 0),
    events:
      events === null
        ? null
        : {
            events,
            page: {
              count: events.length,
              page: 1,
              size: 500,
              total: events.length,
            },
          },
    hasChildren: children !== null,
    id: `/${String(level)}:${label}`,
    key: label,
    label,
    level,
    periodCounts: Object.entries(days).map(([period, count]) => ({
      count,
      period,
    })),
    ...(spanCounts === undefined ? {} : { spanCounts }),
  };
}
