import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryWrapper } from "../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  createLoadedMetrics,
  createLoadedPair,
  loadMetricLayout,
} from "../../../../../../../testing/metrics/loaded-metrics";
import { renderWithCatalog } from "../../../../../../../testing/metrics/metric-catalog";

import { LayoutDatabaseTotals } from "./layout-database-totals";

import type { MetricLayoutProperties } from "../../layout-database-metrics.types";

function clickFirstYear(): void {
  for (const button of screen
    .getAllByRole("button", { name: /2026/ })
    .slice(0, 1)) {
    fireEvent.click(button);
  }
}

/** The layout of both metrics, with the tree the load reads for it. */
async function createLoadedProperties(
  change: Partial<MetricLayoutProperties> = {},
): ReturnType<typeof loadMetricLayout> {
  return loadMetricLayout({
    loadedMetrics: createLoadedPair(9, 18),
    ...change,
  });
}

describe(LayoutDatabaseTotals, () => {
  it("applies its class name", async () => {
    serveCalendarApi();
    render(
      <LayoutDatabaseTotals
        {...await createLoadedProperties()}
        className="layout-database-totals"
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("layout-database-totals").className).toBe(
      "layout-database-totals",
    );
  });

  it("is no loading region, and draws its cards from the load's metrics at once", async () => {
    serveCalendarApi();
    renderWithCatalog(
      <LayoutDatabaseTotals {...await createLoadedProperties()} />,
    );

    expect(screen.getAllByTestId("totals-card")).toHaveLength(2);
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
    renderWithCatalog(
      <LayoutDatabaseTotals {...await createLoadedProperties()} />,
    );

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
      <LayoutDatabaseTotals
        {...await createLoadedProperties({ compare: true })}
      />,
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
        {...await createLoadedProperties({
          groupColors: new Map([["year-2026", "rgb(1, 2, 3)"]]),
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
    renderWithCatalog(
      <LayoutDatabaseTotals {...await createLoadedProperties()} />,
    );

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
    renderWithCatalog(
      <LayoutDatabaseTotals {...await createLoadedProperties()} />,
    );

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
    renderWithCatalog(
      <LayoutDatabaseTotals {...await createLoadedProperties()} />,
    );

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
        {...await createLoadedProperties({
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

  it("hands the toolbar its navigation by the days of the load", async () => {
    serveCalendarApi();

    const properties = await createLoadedProperties();

    renderWithCatalog(<LayoutDatabaseTotals {...properties} />);

    expect(properties.onNavigationChange).toHaveBeenCalledWith(
      expect.objectContaining({ title: "2026-03-01 – 2026-03-31" }),
    );
  });
});
