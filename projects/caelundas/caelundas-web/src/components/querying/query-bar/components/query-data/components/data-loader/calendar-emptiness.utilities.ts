import { isMetricLayout } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.utilities";
import { findEventPage } from "../data-api/events-api.utilities";
import { toDays } from "../data-days/calendar-days.utilities";
import { TOP_LEVEL } from "../data-group-tree/calendar-group-tree.constants";

import type { GroupTree } from "../data-group-tree/calendar-group-tree.types";
import type { CalendarSearch } from "../data-search/calendar-search.types";
import type {
  CalendarEmptiness,
  EmptinessContext,
} from "./calendar-loader.types";
import type { CalendarEventRecord, DateSpan } from "./calendar-records.types";

// 🌎 Public Functions

/**
 * Explains why the load's days hold no events: from the top level's total on a grouped layout, from the events on another.
 */
export async function describeLoad(
  search: CalendarSearch,
  reads: Readonly<{
    events: Promise<{ events: readonly CalendarEventRecord[] }>;
    groups: Promise<GroupTree | null>;
  }>,
  context: EmptinessContext,
): Promise<CalendarEmptiness | null> {
  const [{ events }, groups] = await Promise.all([reads.events, reads.groups]);

  if (groups !== null) {
    // A top level without groups lists no events, as for any empty load.
    return groups.store.levels.get(TOP_LEVEL)?.page.total === 0
      ? describeEmptiness({ ...context, events: [] })
      : null;
  }

  return isMetricLayout(search.layout)
    ? null
    : describeEmptiness({ ...context, events });
}

// 🔏 Private Functions

/**
 * Explains why the view's days hold no events. A one-row probe runs only when
 * a filter emptied them.
 */
async function describeEmptiness(
  data: EmptinessContext & { events: readonly CalendarEventRecord[] },
): Promise<CalendarEmptiness | null> {
  const { dataset, events, filtered, visible } = data;

  if (hasShown(events, visible)) {
    return null;
  }

  if (dataset === null) {
    return { kind: "database" };
  }

  if (visible.end <= dataset.start) {
    return { dataset, jumpTo: dataset.start, kind: "range" };
  }

  if (visible.start > dataset.end) {
    return { dataset, jumpTo: dataset.end, kind: "range" };
  }

  if (!filtered) {
    return { kind: "match" };
  }

  // One unfiltered event in the shown days is all the notice asks of the API.
  const probe = await findEventPage({
    days: toDays(visible),
    page: { flat: true, limit: 1, page: 1 },
  });

  return hasShown(probe.events, visible)
    ? { kind: "filter" }
    : { kind: "match" };
}

/**
 * Whether an event overlaps the days a view shows.
 */
function hasShown(
  events: readonly CalendarEventRecord[],
  visible: DateSpan,
): boolean {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const event of events) {
    if (event.start < visible.end && event.end >= visible.start) {
      return true;
    }
  }

  return false;
}
