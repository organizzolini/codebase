import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLayoutItems } from "./use-layout-items";

const { createLayoutItems, isLayoutChoice } = renderHook(() => useLayoutItems())
  .result.current;

describe(useLayoutItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutItems());

    expect(result.current).toStrictEqual({
      createLayoutItems: expect.any(Function) as unknown,
      isLayoutChoice: expect.any(Function) as unknown,
    });
  });

  describe(createLayoutItems, () => {
    it("lists the layouts as radios, Timeline after Day, Charts and Totals after Table", () => {
      const items = createLayoutItems();

      expect(items.every((item) => item.radio)).toBe(true);
      expect(items.map((item) => item.label)).toStrictEqual([
        "Month",
        "Week",
        "Day",
        "Timeline",
        "Table",
        "Charts",
        "Totals",
      ]);
      expect(items.map((item) => item.value)).toStrictEqual([
        "calendar:month",
        "calendar:week",
        "calendar:day",
        "calendar:timeline",
        "calendar:table",
        "calendar:charts",
        "calendar:totals",
      ]);
    });

    it("describes and draws an icon on every row", () => {
      const items = createLayoutItems();
      const rows = [...items, ...items.flatMap((item) => item.children ?? [])];

      for (const row of rows) {
        expect(row.description).toBeDefined();
        expect(row.icon).toBeDefined();
      }
    });

    it("nests the scales as radios beneath the Timeline layout only", () => {
      const items = createLayoutItems();
      const timeline = items.find((item) => item.value === "calendar:timeline");

      expect(timeline?.children?.map((item) => item.value)).toStrictEqual([
        "scale:day",
        "scale:week",
        "scale:month",
        "scale:quarter",
        "scale:year",
      ]);
      expect(timeline?.children?.every((item) => item.radio)).toBe(true);
      expect(items.filter((item) => item.children !== undefined)).toHaveLength(
        1,
      );
    });
  });

  describe(isLayoutChoice, () => {
    it("lets every row be picked, the timeline's branch too", () => {
      expect(isLayoutChoice()).toBe(true);
    });
  });
});
