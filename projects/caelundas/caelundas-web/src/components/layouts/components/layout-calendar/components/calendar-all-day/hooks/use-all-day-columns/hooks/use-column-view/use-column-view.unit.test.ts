import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createLoadedGroup } from "../../../../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { useColumnView } from "./use-column-view";

const { toColumnView } = renderHook(() => useColumnView()).result.current;

const GROUP = createLoadedGroup("Aspect");
const COLUMN = {
  colorOf: undefined,
  colors: undefined,
  day: "2026-03-03",
  expanded: new Set<string>(),
  failed: new Set<string>(),
  spanIndex: 1,
  timeZone: "UTC",
};

describe(useColumnView, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useColumnView());

    expect(result.current).toStrictEqual({
      toColumnView: expect.any(Function),
    });
  });

  describe("toColumnView", () => {
    it("counts a group's events running through the column's own span, in the column's all-day place", () => {
      const view = toColumnView(COLUMN);

      expect(view.place).toBe("a2026-03-03");
      expect(
        view.countOf(createLoadedGroup("Aspect", { spanCounts: [4, 2] })),
      ).toBe(2);
      expect(view.countOf(createLoadedGroup("Aspect"))).toBe(0);
    });

    it.each([
      ["from the day before to the day after", "02T18", "04T06", true],
      ["starting on the day", "03T00", "05T06", false],
      ["ending on the day", "01T18", "03T23", false],
      [
        "ending at the next midnight, so last on the day after",
        "02T18",
        "04T00",
        true,
      ],
      ["ending a minute into the next day", "02T18", "04T00:01", true],
    ])("holds or drops an event %s", (_name, start, end, held) => {
      const at = (time: string): string =>
        `2026-03-${time.length === 5 ? `${time}:00` : time}:00Z`;

      expect(
        toColumnView(COLUMN).holds(
          createRecord("a", at(start), at(end)),
          GROUP,
        ),
      ).toBe(held);
    });

    it("reads the event's days in the data's zone", () => {
      // 04:00 UTC on 4 March is still 3 March in New York, the column's day.
      const record = createRecord(
        "a",
        "2026-03-02T12:00:00Z",
        "2026-03-04T04:00:00Z",
      );

      expect(toColumnView(COLUMN).holds(record, GROUP)).toBe(true);
      expect(
        toColumnView({ ...COLUMN, timeZone: "America/New_York" }).holds(
          record,
          GROUP,
        ),
      ).toBe(false);
    });
  });
});
