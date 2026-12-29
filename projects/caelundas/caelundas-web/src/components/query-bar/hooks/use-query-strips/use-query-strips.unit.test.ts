import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryStrips } from "./use-query-strips";

import type { UseQueryStripsProperties } from "./use-query-strips.types";

describe(useQueryStrips, () => {
  const read = (
    properties: UseQueryStripsProperties,
  ): ReturnType<typeof useQueryStrips> =>
    renderHook(() => useQueryStrips(properties)).result.current;

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useQueryStrips({ isPaged: false, layout: "timeline" }),
    );

    expect(result.current).toStrictEqual({
      stripMenus: expect.any(Object),
      strips: ["layout", "display", "view", "group", "sort", "filter"],
    });
  });

  it("draws Group, Sort and Filter last, on a layout with nothing to select", () => {
    expect(read({ isPaged: true, layout: "timeline" }).strips).toStrictEqual([
      "layout",
      "display",
      "view",
      "group",
      "sort",
      "filter",
    ]);
  });

  it("adds the table's page and columns, and a chart's metrics", () => {
    const table = read({ isPaged: true, layout: "table" });
    const charts = read({ isPaged: true, layout: "charts" });

    expect(table.strips?.slice(3, 5)).toStrictEqual(["page", "select"]);
    expect(table.stripMenus?.select?.placeholder).toBe("Select...");
    expect(charts.strips?.slice(3, 5)).toStrictEqual(["select", "group"]);
    expect(charts.stripMenus?.select?.placeholder).toBe("Select metrics");
    expect(read({ isPaged: false, layout: "table" }).strips).not.toContain(
      "page",
    );
  });

  it("leaves the skyfield Filter alone, and adds its own controls", () => {
    const { entries, ownStrips, strips } = read({
      isPaged: false,
      layout: "skyfield",
    });

    expect(strips).toStrictEqual(["layout", "display", "view", "filter"]);
    expect(entries?.map(({ label }) => label)).toStrictEqual(["Skyfield"]);
    expect(ownStrips).toBeDefined();
  });
});
