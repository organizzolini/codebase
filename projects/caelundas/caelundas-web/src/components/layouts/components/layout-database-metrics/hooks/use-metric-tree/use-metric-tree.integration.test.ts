import { cleanup, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BUILDER_WAIT } from "../../../../../../../testing/calendar/calendar-page";
import { monthParameter } from "../../../../../../../testing/event-filters";
import { renderCalendarRoute } from "../../../../../../../testing/render-route";

// Each test renders the whole route, which a loaded continuous integration
// runner needs seconds for.
vi.setConfig({ testTimeout: 30_000 });

const GROUP = encodeURIComponent(JSON.stringify([["body"]]));

/**
 * Whether any element of the screen, or of one in it, reads exactly this text.
 */
function hasText(name: string, root: HTMLElement | undefined): boolean {
  return (
    (root === undefined
      ? screen.queryAllByText(name)
      : within(root).queryAllByText(name)
    ).length > 0
  );
}

/**
 * The names of the bars the first chart lists, such as `Alpha: 6`.
 */
function readBars(): string[] {
  return within(screen.getAllByTestId("metric-chart")[0] ?? document.body)
    .queryAllByTestId("chart-bar-row")
    .map((bar) => bar.textContent);
}

// The mocked API answers a tree with groups that hold no events: Zero, Hollow with two empty subgroups, and Void beneath Alpha.
describe("empty groups", () => {
  afterEach(() => {
    cleanup();
  });

  it("draws a bar for every group, empty ones too", async () => {
    await renderCalendarRoute(
      `/?layout=charts&${monthParameter("2026-03-04")}&group=${GROUP}&select=%5B%22events%22%5D`,
      { api: { emptyGroups: true, groupsLikeMetrics: true } },
    );

    await waitFor(() => {
      expect(readBars().length).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    expect(readBars()).toStrictEqual([
      "Alpha: 6",
      "Beta: 4",
      "Zero: 0",
      "Hollow: 0",
    ]);
  });

  it("ignores the removed hideEmpty parameter of an old link, drawing every bar", async () => {
    await renderCalendarRoute(
      `/?layout=charts&${monthParameter("2026-03-04")}&group=${GROUP}&select=%5B%22events%22%5D&hideEmpty=true`,
      { api: { emptyGroups: true, groupsLikeMetrics: true } },
    );

    await waitFor(() => {
      expect(readBars().length).toBeGreaterThan(0);
    }, BUILDER_WAIT);

    expect(readBars()).toStrictEqual([
      "Alpha: 6",
      "Beta: 4",
      "Zero: 0",
      "Hollow: 0",
    ]);
  });

  it("shows every subtotal card on the totals, empty ones too", async () => {
    await renderCalendarRoute(
      `/?layout=totals&${monthParameter("2026-03-04")}&group=${GROUP}&hideEmpty=true`,
      { api: { emptyGroups: true, groupsLikeMetrics: true } },
    );

    const events = await screen.findByRole(
      "article",
      { name: "Events" },
      BUILDER_WAIT,
    );

    await waitFor(() => {
      expect(hasText("Zero", events)).toBe(true);
    }, BUILDER_WAIT);

    expect(hasText("Hollow", events)).toBe(true);
    expect(within(events).getByTestId("totals-value").textContent).toBe("10");
  });
});
