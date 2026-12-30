import { useQueryClient } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryWrapper } from "../../../../../testing/api/query-client";
import {
  readServedApi,
  serveCalendarApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  attributesOptions,
  metricCatalogOptions,
} from "../../../calendar-frame/events-api.utilities";
import { UNREAD_CATALOG } from "../../../layouts/components/layout-database-metrics/hooks/use-metric-catalog/use-metric-catalog.constants";
import { readWindowDays } from "../../components/index-calendar/calendar-loader.utilities";

import { useShownPage } from "./use-shown-page";

const SEARCH = { layout: "calendar-month" } as const;

describe(useShownPage, () => {
  it("returns its result", () => {
    serveCalendarApi();
    const { result } = renderHook(
      () => useShownPage({ data: undefined, search: SEARCH }),
      { wrapper: createQueryWrapper() },
    );

    expect(result.current).toStrictEqual({
      isLoading: true,
      loaded: expect.objectContaining({
        attributes: [],
        catalog: UNREAD_CATALOG,
        events: [],
        layout: "calendar-month",
      }) as unknown,
    });
    expect(readServedApi().requests.calendarEvents).toStrictEqual([]);
  });

  it("holds the attributes and metrics once both are read, before the events", async () => {
    serveCalendarApi();
    const { result } = renderHook(
      () => ({
        client: useQueryClient(),
        page: useShownPage({ data: undefined, search: SEARCH }),
      }),
      { wrapper: createQueryWrapper() },
    );
    const { client } = result.current;

    await client.query(attributesOptions(readWindowDays(SEARCH)));

    expect(result.current.page.loaded.attributes).toStrictEqual([]);

    await client.query(metricCatalogOptions());
    await waitFor(() => {
      expect(result.current.page.loaded.attributes).not.toStrictEqual([]);
    });

    expect(result.current.page.isLoading).toBe(true);
    expect(result.current.page.loaded.catalog.metrics).not.toStrictEqual([]);
  });

  it("gives the loaded page as it is", () => {
    const { result: unread } = renderHook(
      () => useShownPage({ data: undefined, search: SEARCH }),
      { wrapper: createQueryWrapper() },
    );
    const data = { ...unread.current.loaded, layout: "table" as const };
    const { result } = renderHook(
      () => useShownPage({ data, search: SEARCH }),
      {
        wrapper: createQueryWrapper(),
      },
    );

    expect(result.current.isLoading).toBe(false);
    expect(result.current.loaded).toBe(data);
  });
});
