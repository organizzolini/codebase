import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { getMetric } from "../../../../../../../../../testing/metrics/metric-catalog";

import { EventDatabaseTotals } from "./event-database-totals";

import type { MetricGroup } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventDatabaseTotalsProperties } from "./event-database-totals";

function createGroups(count: number): MetricGroup[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `/0:group-${String(index)}`,
    isPreview: false,
    key: `group-${String(index)}`,
    label: `Group ${String(index)}`,
    level: 0,
    path: null,
    rank: null,
    values: [{ metric: "events", previous: null, value: index + 1 }],
  }));
}

function createProperties(
  overrides: Partial<EventDatabaseTotalsProperties> = {},
): EventDatabaseTotalsProperties {
  return {
    compare: false,
    expanded: new Set<string>(),
    groups: createGroups(2),
    metric: getMetric("events"),
    onToggle: vi.fn<(id: string) => void>(),
    total: { metric: "events", previous: null, value: 10 },
    ...overrides,
  };
}

describe(EventDatabaseTotals, () => {
  it("applies its class name", () => {
    render(
      <EventDatabaseTotals
        {...createProperties()}
        className="event-database-totals"
      />,
    );

    expect(screen.getByTestId("event-database-totals").className).toBe(
      "event-database-totals",
    );
  });

  it("shows the metric's label, note and total", () => {
    render(<EventDatabaseTotals {...createProperties()} />);

    expect(screen.getByRole("heading", { name: "Events" })).toBeDefined();
    expect(screen.getByTestId("totals-value").textContent).toBe("10");
    expect(screen.getByText(/How many distinct events/)).toBeDefined();
    expect(screen.queryByTestId("totals-change")).toBeNull();
    expect(screen.queryByTestId("totals-meter")).toBeNull();
  });

  it("shows the change against the previous period when compared", () => {
    render(
      <EventDatabaseTotals
        {...createProperties({
          compare: true,
          total: { metric: "events", previous: 8, value: 10 },
        })}
      />,
    );

    expect(screen.getAllByTestId("totals-change")[0]?.textContent).toContain(
      "vs 8",
    );
  });

  it("draws a meter for a percent metric", () => {
    render(
      <EventDatabaseTotals
        {...createProperties({
          groups: [],
          metric: getMetric("covered-percent"),
          timeZone: "UTC",
          total: { metric: "covered-percent", previous: null, value: 42.5 },
        })}
      />,
    );

    expect(
      screen.getByTestId("totals-meter").getAttribute("aria-valuenow"),
    ).toBe("42.5");
    expect(screen.queryByTestId("totals-group-list")).toBeNull();
  });

  it("nests a card for every group, however many", () => {
    render(
      <EventDatabaseTotals
        {...createProperties({ groups: createGroups(7) })}
      />,
    );

    expect(screen.getAllByTestId("totals-subtotal")).toHaveLength(7);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("colors a group by its key", () => {
    render(
      <EventDatabaseTotals
        {...createProperties({
          groupColors: new Map([["group-0", "rgb(0, 128, 0)"]]),
        })}
      />,
    );

    expect(screen.getAllByTestId("totals-swatch")[0]?.style.background).toBe(
      "rgb(0, 128, 0)",
    );
  });
});
