import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../testing/calendar/calendar-api";
import { createLoadedMetrics } from "../../../../testing/metrics/loaded-metrics";
import { renderWithCatalog } from "../../../../testing/metrics/metric-catalog";

import { LayoutDatabaseTotals } from "./layout-database-totals";

import type { LayoutDatabaseTotalsProperties } from "./layout-database-totals";

function clickFirstYear(): void {
  for (const button of screen
    .getAllByRole("button", { name: /2026/ })
    .slice(0, 1)) {
    fireEvent.click(button);
  }
}

function createProperties(
  overrides: Partial<LayoutDatabaseTotalsProperties> = {},
): LayoutDatabaseTotalsProperties {
  return {
    anchor: new Date("2026-03-01T12:00:00.000Z"),
    compare: false,
    filter: undefined,
    grouping: [{ field: "year" }, { field: "month" }],
    loadedMetrics: createLoadedMetrics({
      data: {
        timezone: "America/New_York",
        total: [
          { metric: "events", previous: 9, value: 10 },
          { metric: "unique-names", previous: 18, value: 20 },
        ],
      },
      metrics: ["events", "unique-names"],
      readMetrics: ["events", "unique-names"],
    }),
    onNavigationChange: vi.fn<() => void>(),
    sort: undefined,
    timeZone: "America/New_York",
    ...overrides,
  };
}

describe(LayoutDatabaseTotals, () => {
  it("applies its class name", () => {
    serveCalendarApi();
    render(
      <LayoutDatabaseTotals
        {...createProperties()}
        className="layout-database-totals"
      />,
    );

    expect(screen.getByTestId("layout-database-totals").className).toBe(
      "layout-database-totals",
    );
  });

  it("shows a skeleton until the load's metrics are in", () => {
    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseTotals {...createProperties({ loadedMetrics: null })} />,
    );

    expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
  });

  it("names its container by what the skeleton announces while loading, and no longer once it has cards", async () => {
    serveCalendarApi();

    const { rerender } = renderWithCatalog(
      <LayoutDatabaseTotals {...createProperties({ loadedMetrics: null })} />,
    );

    expect(screen.getByRole("region", { name: "Loading totals" })).toBe(
      screen.getByTestId("layout-database-totals"),
    );
    expect(screen.getAllByText("Loading totals")).toHaveLength(1);

    rerender(<LayoutDatabaseTotals {...createProperties()} />);

    await waitFor(() => {
      expect(screen.getAllByTestId("totals-card")).toHaveLength(2);
    });

    expect(screen.queryByRole("region", { name: "Loading totals" })).toBeNull();
    expect(
      screen
        .getByTestId("layout-database-totals")
        .hasAttribute("aria-labelledby"),
    ).toBe(false);
  });

  it("shows a card for each metric with its total", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(<LayoutDatabaseTotals {...createProperties()} />);

    await waitFor(() => {
      expect(screen.getAllByTestId("totals-card")).toHaveLength(2);
    });

    const [events, names] = screen.getAllByTestId("totals-value");

    expect(events?.textContent).toBe("10");
    expect(names?.textContent).toBe("20");
    expect(screen.queryByTestId("totals-change")).toBeNull();
  });

  it("shows the change against the period before when compared", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseTotals {...createProperties({ compare: true })} />,
    );

    await waitFor(() => {
      expect(screen.getAllByTestId("totals-change").length).toBeGreaterThan(0);
    });
  });

  it("colors the groups by their keys", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseTotals
        {...createProperties({
          groupColors: new Map([["2026", "rgb(1, 2, 3)"]]),
        })}
      />,
    );

    await waitFor(() => {
      expect(screen.getAllByTestId("totals-swatch")[0]?.style.background).toBe(
        "rgb(1, 2, 3)",
      );
    });
  });

  it("lists only the top-level group until it is opened, as the charts do", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(<LayoutDatabaseTotals {...createProperties()} />);

    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /2026/ })).toHaveLength(2);
    });

    expect(screen.queryByText("March 2026")).toBeNull();
    expect(
      screen
        .getAllByRole("button", { name: /2026/ })[0]
        ?.getAttribute("aria-expanded"),
    ).toBe("false");
  });

  it("opens a group into its subgroups, and closes it again", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(<LayoutDatabaseTotals {...createProperties()} />);

    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /2026/ })).toHaveLength(2);
    });

    clickFirstYear();

    await waitFor(() => {
      expect(screen.getAllByText("March 2026").length).toBeGreaterThan(0);
    });

    // The open group's header stays above the subgroups it opened into.
    expect(
      screen
        .getAllByRole("button", { name: /2026/ })[0]
        ?.getAttribute("aria-expanded"),
    ).toBe("true");

    clickFirstYear();

    await waitFor(() => {
      expect(screen.queryByText("March 2026")).toBeNull();
    });
  });

  it("nests the subtotals in a card, with no more card or sum", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(<LayoutDatabaseTotals {...createProperties()} />);

    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /2026/ })).toHaveLength(2);
    });

    clickFirstYear();

    await waitFor(() => {
      expect(
        screen.getAllByTestId("totals-subtotal").length,
      ).toBeGreaterThanOrEqual(2);
    });

    expect(screen.queryByTestId("totals-more")).toBeNull();
    expect(screen.queryByTestId("totals-sums-to")).toBeNull();
  });

  it("says when there are no totals", async () => {
    expect.hasAssertions();

    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseTotals
        {...createProperties({
          loadedMetrics: createLoadedMetrics({
            data: { timezone: "America/New_York", total: [] },
            metrics: [],
            readMetrics: [],
          }),
        })}
      />,
    );

    await expect(
      screen.findByText("There are no totals to show for these days."),
    ).resolves.toBeDefined();
  });
});
