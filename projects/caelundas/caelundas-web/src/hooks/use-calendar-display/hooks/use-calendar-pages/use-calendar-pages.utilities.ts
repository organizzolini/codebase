import { findEventPage } from "../../../../components/calendar-page/events-calendar/components/events-api/events-api.utilities";

import type { FollowingPages } from "../../../../components/calendar-page/events-calendar/components/calendar-loader/calendar-loader.types";
import type { CalendarEventRecord } from "../../../../components/calendar-page/events-calendar/components/calendar-loader/calendar-records.types";

/**
 * Reads the pages left in turn, never past the last, reporting each page's events; stops once stale.
 */
export async function readFollowingPages(
  following: FollowingPages,
  progress: Readonly<{
    isStale: () => boolean;
    report: (events: CalendarEventRecord[]) => void;
  }>,
): Promise<void> {
  if (following.next > following.count) {
    return;
  }

  // One page at a time keeps the API from being asked for every page at once.
  const page = await findEventPage({
    ...following.query,
    page: { ...following.query.page, number: following.next },
  });

  if (progress.isStale()) {
    return;
  }

  progress.report(page.events);

  return readFollowingPages(
    { ...following, next: following.next + 1 },
    progress,
  );
}
