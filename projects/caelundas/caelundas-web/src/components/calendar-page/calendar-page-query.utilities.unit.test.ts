import { HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { caelundasApi } from "../../../testing/api/caelundas-api";
import { createTestQueryClient } from "../../../testing/api/query-client";
import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { dateRule } from "../../../testing/event-filters";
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
          filter: [dateRule("2026-03-01")],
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
});
