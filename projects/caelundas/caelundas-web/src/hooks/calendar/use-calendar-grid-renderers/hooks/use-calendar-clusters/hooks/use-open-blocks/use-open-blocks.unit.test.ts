import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOpenBlocks } from "./use-open-blocks";

import type { CalendarEventRecord } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

describe(useOpenBlocks, () => {
  it("leaves a closed block as it is", () => {
    const event = {
      end: new Date("2026-01-01T01:00:00Z"),
      id: "cluster-a",
      start: new Date("2026-01-01T00:00:00Z"),
    } as CalendarEventRecord;

    const { result } = renderHook(() =>
      useOpenBlocks({
        clustered: { events: [event], members: new Map() },
        expanded: new Set(),
        grouping: [],
      }),
    );

    expect(result.current.shown).toStrictEqual([event]);
  });
});
