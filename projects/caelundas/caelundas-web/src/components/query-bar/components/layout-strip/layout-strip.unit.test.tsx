import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";
import { LAYOUT_OPTIONS } from "../../hooks/use-layout-parameters/layout-names.constants";

import { LayoutStrip } from "./layout-strip";

import type { QueryCatalog } from "@codebase/presentation";

const CATALOG: QueryCatalog = {
  attributes: [],
  displays: [],
  layouts: [{ name: "Table", slug: "table" }],
  limits: { groupingLevels: 16 },
  metrics: [],
  pageSizes: [100, 250],
  sorts: [],
  views: [],
};

describe(LayoutStrip, () => {
  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper();

    render(
      <LayoutStrip
        catalog={CATALOG}
        className="layout-strip"
        value={{ display: [], layout: "table" }}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("layout-strip").className).toBe("layout-strip");
  });

  it.each([
    ["calendar-year", "years-icon.svg"],
    ["calendar-month", "months-icon.svg"],
    ["calendar-week", "weeks-icon.svg"],
    ["calendar-day", "days-icon.svg"],
    ["timeline-year", "years-icon.svg"],
    ["timeline-month", "months-icon.svg"],
    ["timeline-week", "weeks-icon.svg"],
    ["timeline-day", "days-icon.svg"],
  ])("draws %s with its period's glyph", async (layout, iconFile) => {
    const { wrapper } = await createSearchWrapper();

    render(
      <LayoutStrip
        catalog={{ ...CATALOG, layouts: LAYOUT_OPTIONS }}
        value={{ display: [], layout }}
      />,
      { wrapper },
    );

    expect(
      screen
        .getByTestId("layout-strip")
        .querySelector<HTMLElement>("[data-icon]")?.dataset["icon"],
    ).toBe(iconFile);
  });
});
