import { useCallback, useMemo, useState } from "react";

import { CalendarGroupsContext } from "../../src/components/layouts/layout-calendar/layout-calendar.constants";
import {
  isOpenAt,
  setOpenAt,
  setPlaces,
} from "../../src/components/querying/query-bar/components/query-data/components/data-search/open-places.utilities";

import type { EventGroupField } from "../../src/components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { LoadedGroup } from "../../src/components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../src/components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventGroupLevelInput } from "../../src/graphql/generated/operations";
import type { ReactNode } from "react";

const NO_FIELDS: readonly EventGroupField[] = [];
const NO_GROUPING: readonly EventGroupLevelInput[] = [];

/** The open groups a harness starts with, and its pill keys. */
export interface CalendarGroupsHarnessProperties {
  children: ReactNode;
  /** The fields that name the groups of loaded events. */
  fields?: readonly EventGroupField[];
  /** The levels the groups are read by. */
  grouping?: readonly EventGroupLevelInput[];
  groups: null | readonly LoadedGroup[];
  /** The ids open to begin with. */
  open?: readonly string[];
}

/** What a loaded group is made of, beyond the label. */
export interface LoadedGroupOptions {
  children?: LoadedGroup[] | null;
  /** The events it has on each day, by day. */
  days?: Readonly<Record<string, number>>;
  /** The events it has read, as an open last-level group does. */
  events?: CalendarEventRecord[] | null;
  level?: number;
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
  } = properties;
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
    [],
  );
  const value = useMemo(
    () => ({
      colorOf: undefined,
      expanded,
      fields,
      groupColors: undefined,
      grouping,
      groups,
      setPlaces: changePlaces,
      toggle: (place: string, id: string) => {
        setExpanded((previous) =>
          setOpenAt(previous, `${place}${id}`, !isOpenAt(previous, place, id)),
        );
      },
    }),
    [expanded, fields, grouping, groups, changePlaces],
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
  const { children = null, days = {}, events = null, level = 0 } = options;

  return {
    children,
    count: Object.values(days).reduce((sum, count) => sum + count, 0),
    dayCounts: Object.entries(days).map(([day, count]) => ({ count, day })),
    events:
      events === null
        ? null
        : {
            events,
            page: {
              count: events.length,
              limit: 500,
              page: 1,
              total: events.length,
            },
          },
    hasChildren: children !== null,
    id: `/${String(level)}:${label}`,
    key: label,
    label,
    level,
  };
}
