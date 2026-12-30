import { useCallback } from "react";

import { isOpenAt } from "../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { usePendingContents } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-pending-contents/use-pending-contents";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";
import type { UsePendingContentsResult } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-pending-contents/use-pending-contents.types";
import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { PlacedGroupsView } from "../../calendar-open-groups.types";
import type { UsePlacedGroupsResult } from "./use-placed-groups.types";

// 🧩 Hook

/**
 * Gives a place's groups as its pills and cards.
 */
export function usePlacedGroups(): UsePlacedGroupsResult {
  // 🪝 Hooks
  const { getPendingContents } = usePendingContents();

  // 🏗 Setup
  const toPlacedGroups = useCallback(
    (
      groups: readonly LoadedGroup[],
      view: Readonly<PlacedGroupsView>,
    ): EventGroupNode[] => {
      const roots: EventGroupNode[] = [];
      const pending = groups
        .map((group) => ({
          group,
          into: roots,
          parentColor: undefined as string | undefined,
        }))
        .toReversed();

      // A loop rather than recursion keeps the call stack flat however deep the tree goes.
      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        const { group, into, parentColor } = item;
        const count = view.countOf(group);

        if (count > 0) {
          const color = view.colors?.get(group.key ?? "") ?? parentColor;
          const node = toPlacedNode(
            group,
            { color, count, getPendingContents },
            view,
          );

          into.push(node);

          if (isOpenAt(view.expanded, view.place, group.id)) {
            pending.push(
              ...(group.children ?? [])
                .map((child) => ({
                  group: child,
                  into: node.children,
                  parentColor: color,
                }))
                .toReversed(),
            );
          }
        }
      }

      return roots;
    },
    [getPendingContents],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toPlacedGroups };
}

// 🔏 Private Functions

/**
 * The events an open last-facet group has read that the place holds, colored as the loaded ones are.
 */
function listPlacedEvents(
  group: LoadedGroup,
  view: Readonly<PlacedGroupsView>,
): CalendarEventRecord[] {
  const events: CalendarEventRecord[] = [];

  for (const event of group.events?.events ?? []) {
    if (view.holds(event, group)) {
      events.push(
        view.colorOf === undefined
          ? event
          : { ...event, color: view.colorOf(event) },
      );
    }
  }

  return events;
}

/**
 * The events a group has read for a place: its own when read apart, else those read for everywhere.
 */
function readPlaceEvents(
  group: LoadedGroup,
  place: string,
): LoadedGroup["events"] {
  return group.placeEvents?.get(place) ?? group.events;
}

/**
 * A group as the place draws it, its subgroups still to be added.
 */
function toPlacedNode(
  group: LoadedGroup,
  drawn: Readonly<{
    color: string | undefined;
    count: number;
    getPendingContents: UsePendingContentsResult["getPendingContents"];
  }>,
  view: Readonly<PlacedGroupsView>,
): EventGroupNode {
  const { color, count, getPendingContents } = drawn;
  const isOpen = isOpenAt(view.expanded, view.place, group.id);
  const placed = { ...group, events: readPlaceEvents(group, view.place) };
  // Read before the fallbacks below, which would hide that its contents are unread.
  const waiting = getPendingContents(placed, {
    count,
    failed: view.failed,
    // A place whose own read failed waits for Retry, not for its events.
    isOpen: isOpen && !view.failed.has(`${view.place}${group.id}`),
  });

  return {
    children: [],
    // A group's own color by its key, else its parent's; none when neither has one.
    color,
    count,
    events: isOpen ? listPlacedEvents(placed, view) : [],
    id: group.id,
    key: group.key,
    label: group.label,
    level: group.level,
    ...(waiting === null ? {} : { pending: waiting }),
  };
}
