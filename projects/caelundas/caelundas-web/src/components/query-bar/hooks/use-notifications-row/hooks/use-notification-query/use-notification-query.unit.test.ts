import { defaultStringifySearch } from "@tanstack/react-router";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useNotificationQuery } from "./use-notification-query";

import type { UseNotificationQueryResult } from "./use-notification-query.types";

const MOON = { field: "body", operator: "ANY", values: ["body-moon"] };

/** A link's search for the Moon on some days. */
function moonSearch(
  days: readonly string[],
  layout = "table",
): Record<string, unknown> {
  return {
    filtering: {
      rules: [MOON, { field: "date", operator: "BETWEEN", values: days }],
    },
    layout,
  };
}

async function renderQuery(search: Readonly<Record<string, unknown>>): Promise<
  Awaited<ReturnType<typeof createSearchWrapper>> & {
    result: { current: UseNotificationQueryResult };
  }
> {
  const page = await createSearchWrapper(search);
  const { result } = renderHook(() => useNotificationQuery(), {
    wrapper: page.wrapper,
  });

  return { ...page, result };
}

/** A subscription to a link's search. */
function subscribe(
  search: Readonly<Record<string, unknown>>,
  firstDay: null | string,
  lastDay: null | string,
): Parameters<UseNotificationQueryResult["isCurrent"]>[0] {
  return {
    firstDay,
    lastDay,
    link: defaultStringifySearch(search),
    moments: ["START"],
    summaryTime: "08:30",
    summaryZone: "Asia/Tokyo",
  };
}

describe(useNotificationQuery, () => {
  beforeEach(() => {
    vi.useFakeTimers({
      now: new Date("2027-01-20T17:00:00Z"),
      toFake: ["Date"],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "table" });
    const { result } = renderHook(() => useNotificationQuery(), { wrapper });

    expect(result.current).toStrictEqual({
      isCurrent: expect.any(Function),
      link: undefined,
      listExtensions: expect.any(Function),
      openLink: expect.any(Function),
    });
  });

  it("is the page's link without what opens the menu", async () => {
    const search = moonSearch(["2027-01-01", "2027-01-31"]);
    const { result } = await renderQuery({ ...search, notifications: "open" });

    expect(result.current.link).toBe(defaultStringifySearch(search));
  });

  it("is no query with nothing but days", async () => {
    const { result } = await renderQuery({
      filtering: {
        rules: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2027-01-01", "2027-01-31"],
          },
        ],
      },
    });

    expect(result.current.link).toBeUndefined();
  });

  it("knows a subscription to the page's query by its filter, not its layout", async () => {
    const days = ["2027-01-01", "2027-01-31"];
    const { result } = await renderQuery(moonSearch(days));
    const isCurrent = (search: Readonly<Record<string, unknown>>): boolean =>
      result.current.isCurrent(subscribe(search, null, null));

    expect(isCurrent(moonSearch(days, "grid"))).toBe(true);
    expect(isCurrent(moonSearch(["2027-01-01", "2027-02-28"]))).toBe(false);
    expect(isCurrent({ layout: "gone" })).toBe(false);
  });

  it("extends a running query from its last day, and drops the days gone by", async () => {
    const { result } = await renderQuery({});
    const search = moonSearch(["2027-01-01", "2027-01-31"], "timeline");
    const extensions = result.current.listExtensions(
      subscribe(search, "2027-01-01", "2027-01-31"),
    );

    expect(extensions.map(({ label }) => label)).toStrictEqual([
      "1 month",
      "3 months",
      "1 year",
    ]);
    expect(extensions[0]?.request).toStrictEqual({
      link: defaultStringifySearch(
        moonSearch(["2027-01-20", "2027-02-28"], "timeline"),
      ),
      moments: ["START"],
      summaryTime: "08:30",
      summaryZone: "Asia/Tokyo",
    });
  });

  it("extends one that ran out from today, by no more than its layout draws", async () => {
    const { result } = await renderQuery({});
    const extend = (first: string, last: string): string[] =>
      result.current
        .listExtensions(subscribe(moonSearch([first, last]), first, last))
        .map(({ request }) => request.link);

    const ended = extend("2026-12-01", "2027-01-10");

    expect(ended).toHaveLength(3);
    expect(ended[0]).toContain("2027-02-20");
    // The table draws a year at most.
    expect(extend("2027-02-01", "2027-02-10")).toHaveLength(2);
  });

  it("extends nothing open, or that it cannot read", async () => {
    const { result } = await renderQuery({});

    expect(
      result.current.listExtensions(
        subscribe(moonSearch(["this-month"]), null, null),
      ),
    ).toStrictEqual([]);
    expect(
      result.current.listExtensions(
        subscribe({ layout: "gone" }, null, "2027-01-31"),
      ),
    ).toStrictEqual([]);
  });

  it("turns the page to a link, the menu as the page's own opened it", async () => {
    const { getSearch, result } = await renderQuery({ notifications: "open" });

    act(() => {
      result.current.openLink("?layout=table");
    });

    await waitFor(() => {
      expect(getSearch()).toStrictEqual({
        layout: "table",
        notifications: "open",
      });
    });
  });
});
