import { fireEvent, render, screen } from "@testing-library/react";
import { use } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
  groupKey,
} from "../../../../testing/calendar/calendar-builders";
import { LayoutGroupsContext } from "../../../hooks/layouts/use-layout-group-expansion/use-layout-group-expansion.constants";
import { LayoutGroupsProvider } from "../layouts/components/layout-groups-provider/layout-groups-provider";

import { LayoutTimeline } from "./layout-timeline";

import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ReactNode } from "react";

const FACETS = [
  facet({
    id: "type",
    name: "Type",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "aspect",
        name: "Aspect",
        path: "Aspect",
      }),
      facetValue({
        count: 1,
        depth: 1,
        id: "ingress",
        name: "Ingress",
        path: "Ingress",
      }),
    ],
  }),
];

function event(
  id: string,
  tag: Readonly<{ id: string; name: string }>,
): CalendarEventRecord {
  const at = new Date("2026-03-04T10:00:00.000Z");

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    groups: [[groupKey({ key: tag.id, label: tag.name, path: tag.name })]],
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
    tags: [{ depth: 1, id: tag.id, name: tag.name, path: tag.name }],
    timezone: "UTC",
  };
}

// A second consumer of the provider's state, reading what the timeline's groups changed.
function OpenGroups(): ReactNode {
  const { state } = use(LayoutGroupsContext);

  return (
    <output data-testid="open-groups">{[...state.expanded].length}</output>
  );
}

describe(LayoutTimeline, () => {
  it("applies its class name", () => {
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        className="layout-timeline"
        events={[]}
        facets={[]}
        grouping={[]}
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByTestId("layout-timeline").className).toBe(
      "layout-timeline",
    );
  });

  it("names the tree column Groups", () => {
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        facets={[]}
        grouping={[]}
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByText("Groups")).toBeDefined();
    expect(screen.queryByText("Resources")).toBeNull();
  });

  it("draws every event in one row when not grouped, titling its period", () => {
    const onNavigationChange = vi.fn();
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        facets={[]}
        grouping={[]}
        onDateChange={() => {}}
        onNavigationChange={onNavigationChange}
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByText("All events")).toBeDefined();
    expect(onNavigationChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "March 2026" }),
    );
  });

  it("zooms a phone's day in", () => {
    const onNavigationChange = vi.fn();
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        facets={[]}
        grouping={[]}
        onDateChange={() => {}}
        onNavigationChange={onNavigationChange}
        scale="day"
        timeZone="America/New_York"
        compact
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));

    expect(onNavigationChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Sunday, March 15, 2026" }),
    );
  });

  it("opens and closes a group for the provider's other consumers when its caret is clicked", () => {
    render(
      <LayoutGroupsProvider>
        <LayoutTimeline
          anchor={new Date("2026-03-04T12:00:00.000Z")}
          events={[
            event("a", { id: "aspect", name: "Aspect" }),
            event("b", { id: "ingress", name: "Ingress" }),
          ]}
          facets={FACETS}
          grouping={[{ field: "tag:type" }]}
          onDateChange={() => {}}
          onNavigationChange={() => {}}
          timeZone="UTC"
        />
        <OpenGroups />
      </LayoutGroupsProvider>,
    );
    const openCount = (): null | string =>
      screen.getByTestId("open-groups").textContent;
    const baseline = Number(openCount());

    const [caret] = screen.getAllByRole("button", { name: "Ingress" });

    if (caret === undefined) {
      throw new Error("The Ingress group has no caret.");
    }
    fireEvent.click(caret);

    expect(caret.getAttribute("aria-expanded")).toBe("true");
    expect(openCount()).toBe(String(baseline + 1));

    fireEvent.click(caret);

    expect(caret.getAttribute("aria-expanded")).toBe("false");
    expect(openCount()).toBe(String(baseline));
  });
});
