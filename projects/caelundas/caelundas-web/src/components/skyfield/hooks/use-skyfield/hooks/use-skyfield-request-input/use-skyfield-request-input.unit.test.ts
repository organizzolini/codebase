import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryWrapper,
  createTestQueryClient,
} from "../../../../../../../testing/api/query-client";
import { createSkyfieldOptions } from "../../../../../../../testing/browser/skyfield-scene";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  SKY_ATTRIBUTES,
  SKY_EVENTS,
} from "../../../../../../../testing/calendar/calendar-api/calendar-sky";
import { filterRule } from "../../../../../../../testing/event-filters";
import { PAGE_KEY } from "../../../../../calendar-page/calendar-page-query.constants";

import { HORIZON_FIELDS } from "./hooks/use-skyfield-overlays/use-skyfield-overlays.constants";
import { useSkyfieldRequestInput } from "./use-skyfield-request-input";

describe(useSkyfieldRequestInput, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () =>
        useSkyfieldRequestInput({
          currentTimeMs: 0,
          hasSky: false,
          hidden: true,
          options: createSkyfieldOptions({ interactive: false }),
        }),
      { wrapper: createQueryWrapper() },
    );

    expect(result.current).toStrictEqual({
      almanac: undefined,
      baseInput: undefined,
      resolveSkyfieldTimeMs: expect.any(Function) as unknown,
    });
  });

  it("asks for the bodies and signs of the filter behind a layout, wherever the drawing is turned", () => {
    const options = createSkyfieldOptions({
      filter: [filterRule("body", "IS", ["body-mars"])],
      interactive: false,
      longitudeDegrees: 10,
      signPie: true,
      skyDate: "2026-12-01",
    });
    const { result } = renderHook(
      () =>
        useSkyfieldRequestInput({
          currentTimeMs: 0,
          hasSky: false,
          hidden: false,
          options,
        }),
      { wrapper: createQueryWrapper() },
    );

    expect(result.current.baseInput).toMatchObject({
      bodies: ["mars"],
      longitudeDegrees: -74,
      signPie: true,
    });
  });

  it("adds the bodies the layout's days have events of", async () => {
    serveCalendarApi({
      attributes: [
        ...SKY_ATTRIBUTES,
        ...HORIZON_FIELDS.map((id) => ({ id, name: id, parentId: null })),
      ],
      events: SKY_EVENTS,
    });

    const client = createTestQueryClient();
    const options = createSkyfieldOptions({
      days: ["2026-03-01", "2026-03-31"],
      filter: [filterRule("simple-aspect", "IS", ["simple-aspect-trine"])],
      interactive: false,
      skyDate: "2026-03-01",
    });

    client.setQueryData([PAGE_KEY, "month"], "a page");

    const { result } = renderHook(
      () =>
        useSkyfieldRequestInput({
          currentTimeMs: 0,
          hasSky: false,
          hidden: false,
          options,
        }),
      { wrapper: createQueryWrapper(client) },
    );

    await waitFor(() => {
      expect(result.current.baseInput?.bodies).toStrictEqual(["venus", "mars"]);
    });
  });
});
