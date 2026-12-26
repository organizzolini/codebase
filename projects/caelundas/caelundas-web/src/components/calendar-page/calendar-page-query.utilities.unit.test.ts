import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { caelundasApi } from "../../../testing/api/caelundas-api";
import { createTestQueryClient } from "../../../testing/api/query-client";
import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { dateRule, periodRule } from "../../../testing/event-filters";
import { AttributesDocument } from "../../graphql/generated/operations";

import { calendarPageOptions } from "./calendar-page-query.utilities";

describe(calendarPageOptions, () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("leaves retrying to each read, so a failing one is sent three times in all", async () => {
    serveCalendarApi();
    let sent = 0;
    serveGraphqlApi(
      caelundasApi.query(AttributesDocument, () => {
        sent += 1;

        return HttpResponse.json({}, { status: 500 });
      }),
    );
    const client = createTestQueryClient();

    await expect(
      client.query(
        calendarPageOptions(client, {
          filtering: { rules: [dateRule("2026-03-01")] },
          layout: "calendar-month",
        }),
      ),
    ).rejects.toThrow(Error);
    expect(sent).toBe(3);
  });

  it("keys a link that names no date by today, so another day loads anew", () => {
    const client = createTestQueryClient();
    const readKey = (now: string): unknown => {
      vi.setSystemTime(new Date(now));

      return calendarPageOptions(client, { layout: "calendar-month" }).queryKey;
    };

    expect(readKey("2026-03-01T12:00:00")).not.toStrictEqual(
      readKey("2026-03-02T12:00:00"),
    );
  });

  it.each([
    ["this-week", "table", "2026-03-07", "2026-03-08"],
    ["this-month", "calendar-month", "2026-03-31", "2026-04-01"],
    ["this-year", "totals", "2026-12-31", "2027-01-01"],
  ] as const)(
    "keys %s by its days, so a page left open loads the next anew",
    (period, layout, last, next) => {
      const client = createTestQueryClient();
      const readKey = (day: string): unknown => {
        vi.setSystemTime(new Date(`${day}T12:00:00`));

        return calendarPageOptions(client, {
          filtering: { rules: [periodRule(period)] },
          layout,
        }).queryKey;
      };

      expect(readKey(last)).not.toStrictEqual(readKey(next));
    },
  );
});
