import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryWrapper } from "../../../../../testing/api/query-client";

import { LayoutSections } from "./layout-sections";

describe(LayoutSections, () => {
  it("applies its class name", () => {
    render(
      <LayoutSections
        anchor={new Date("2026-03-04T12:00:00.000Z")}
        cardWidths={new Map()}
        className="layout-sections"
        events={[]}
        grouping={{ facets: [] }}
        layout="table"
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        timeZone="UTC"
        tree={null}
        valuedAttributes={[]}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("layout-sections").className).toBe(
      "layout-sections",
    );
    expect(screen.getByTestId("layout-database-table")).toBeDefined();
  });

  it.each(["grid", "list"] as const)(
    "renders the %s layout as cards",
    (layout) => {
      render(
        <LayoutSections
          anchor={new Date("2026-03-04T12:00:00.000Z")}
          cardWidths={new Map()}
          events={[]}
          grouping={{ facets: [] }}
          layout={layout}
          onDateChange={() => {}}
          onNavigationChange={() => {}}
          timeZone="UTC"
          tree={null}
          valuedAttributes={[]}
        />,
        { wrapper: createQueryWrapper() },
      );

      expect(screen.getByTestId("layout-database-cards")).toBeDefined();
      expect(screen.queryByTestId("layout-database-table")).toBeNull();
    },
  );

  it("renders the timeline layout when selected", () => {
    render(
      <LayoutSections
        anchor={new Date("2026-03-04T12:00:00.000Z")}
        cardWidths={new Map()}
        events={[]}
        grouping={{ facets: [] }}
        layout="timeline"
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        timeZone="UTC"
        tree={null}
        valuedAttributes={[]}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("layout-timeline")).toBeDefined();
  });
});
