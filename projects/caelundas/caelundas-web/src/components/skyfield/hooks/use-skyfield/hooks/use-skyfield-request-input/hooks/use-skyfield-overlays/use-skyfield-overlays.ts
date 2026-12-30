import { useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";

import { readCalendarEvents } from "../../../../../../../calendar-frame/events-api.utilities";
import { PAGE_KEY } from "../../../../../../../calendar-page/calendar-page-query.constants";
import {
  listClauses,
  toCalendarEventsInput,
  toEventFilterInput,
} from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import { addCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { readEveryEvent } from "../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import { CALENDAR_PAGE_SIZE } from "../../../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { SKYFIELD_BODY_SLUGS } from "../../../../../../components/layout-skyfield/layout-skyfield.constants";

import {
  EMPTY_OVERLAYS,
  HORIZON_FIELDS,
} from "./use-skyfield-overlays.constants";

import type { CalendarGroupRead } from "../../../../../../../calendar-frame/events-api.types";
import type { SkyfieldOptions } from "../../../../use-skyfield.types";
import type { UseSkyfieldOverlaysResult } from "./use-skyfield-overlays.types";
import type { QueryFilterNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads what the sky behind a layout plots, once the page's own reads are done.
 */
export function useSkyfieldOverlays(
  options: Readonly<SkyfieldOptions>,
): UseSkyfieldOverlaysResult {
  const { days, filter, interactive, off, skyDate } = options;

  // 🪝 Hooks
  const client = useQueryClient();
  const isPageLoading = useIsFetching({ queryKey: [PAGE_KEY] }) > 0;
  const { data: { bodySlugs, events } = EMPTY_OVERLAYS } =
    useQuery<UseSkyfieldOverlaysResult>({
      enabled:
        !interactive &&
        !off &&
        !isPageLoading &&
        client
          .getQueriesData({ queryKey: [PAGE_KEY] })
          .some(([, page]) => page !== undefined),
      // Another filter's bodies are not this one's; another day's stay until its own arrive.
      placeholderData: (last, query) =>
        JSON.stringify(query?.queryKey[1]) === JSON.stringify(filter)
          ? last
          : undefined,
      queryFn: async ({ signal }): Promise<UseSkyfieldOverlaysResult> => {
        if (days === undefined || skyDate === undefined) return EMPTY_OVERLAYS;

        const sent = toEventFilterInput(filter);
        const [plotted, [answer]] = await Promise.all([
          // The sky is drawn at a midnight of UTC, which other zones have a day either side.
          readEveryEvent(
            client,
            { days: [addCalendarDays(skyDate, -1), skyDate], filter: sent },
            { signal, size: CALENDAR_PAGE_SIZE },
          ),
          readCalendarEvents(
            client,
            [
              toCalendarEventsInput({
                days,
                filter: withoutHorizon(sent),
                grouping: { levels: ["body"] },
                pagination: { page: 1, size: CALENDAR_PAGE_SIZE },
              }),
            ],
            signal,
          ),
        ]);

        return {
          bodySlugs: listBodySlugs(answer?.groupPage?.nodes),
          events: plotted,
        };
      },
      queryKey: ["skyfieldOverlays", filter, skyDate, days],
    });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { bodySlugs, events };
}

// 🔏 Private Functions

/** The bodies among some groups by body that the sky can plot. */
function listBodySlugs(groups: readonly CalendarGroupRead[] = []): string[] {
  const slugs: string[] = [];

  for (const { key } of groups) {
    const slug = key?.replace("body-", "").replaceAll("-", "_") ?? "";

    if (SKYFIELD_BODY_SLUGS.has(slug)) slugs.push(slug);
  }

  return slugs;
}

/** A filter that also leaves out the events tied to the horizon. */
function withoutHorizon(filter: null | QueryFilterNode): QueryFilterNode {
  const horizon: QueryFilterNode[] = [];

  for (const field of HORIZON_FIELDS) {
    horizon.push({ condition: { field, operator: "ANY", values: [] } });
  }

  return { and: [...listClauses(filter), { not: { or: horizon } }] };
}
