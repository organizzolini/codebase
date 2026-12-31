import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { installPageClock, runPageClock } from "../../../browser/page-clock";
import { dateRule } from "../../../event-filters";
import { createFacetsLink } from "../../../metrics/calendar-links";
import { renderCalendarRoute } from "../../../render-route";
import { BUILDER_WAIT, findFacetName } from "../../calendar-page";
import { readServedApi } from "../calendar-api";

import { getRenderedRouter, settle } from "./calendar-route-helpers";

// The route helper builds its own router, so the one it built is kept for
// a test that navigates it.
vi.mock(import("../../../../src/router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

vi.setConfig({ testTimeout: 45_000 });

const FAILURE = /^Some of the table could not be loaded/u;

/** Opens or closes the year's group, as a reader does. */
function clickYear(): void {
  const [year] = within(
    screen.getByTestId("layout-database-table"),
  ).getAllByRole("button", { name: /2026/u });

  if (year !== undefined) {
    fireEvent.click(year);
  }
}

/** How many reads the mock API has answered or is answering. */
function countRequests(): number {
  return readServedApi().requests.calendarEvents.length;
}

/** Moves the link, then lets what it asked for arrive. */
async function move(change: Record<string, unknown>): Promise<void> {
  await getRenderedRouter().navigate({
    search: (previous) => ({ ...previous, ...change }),
    to: "/",
  });
  await runPageClock(300);
  await settle();
}

/** Picks one action from a grouping facet's menu. */
async function pickFacetAction(facet: string, action: string): Promise<void> {
  fireEvent.click(await findFacetName("Start", facet === "Year" ? 0 : 1));
  fireEvent.click(await screen.findByRole("menuitem", { name: action }));
}

/** The table's row for March, which only an open year holds. */
function queryMarchRow(): HTMLElement | null {
  return within(screen.getByTestId("layout-database-table")).queryByRole(
    "button",
    { name: /March/u },
  );
}

/** Draws the table by year and month with no group open. */
async function renderClosedTable(): Promise<void> {
  await renderCalendarRoute(createFacetsLink("table"));
  await screen.findAllByRole("button", { name: /2026/u }, BUILDER_WAIT);
  await settle();
}

describe("the open groups of a page", () => {
  beforeEach(() => {
    installPageClock();
  });

  it("keeps a failed group to its Retry while the sky moves", async () => {
    await renderClosedTable();
    readServedApi().fail("The group is down");

    clickYear();
    await screen.findByText(FAILURE, {}, BUILDER_WAIT);
    const failed = countRequests();

    await move({ "skyfield.lon": 51.5 });

    expect(countRequests()).toBe(failed);
    expect(screen.getByText(FAILURE)).toBeDefined();

    readServedApi().recover();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await waitFor(() => {
      expect(queryMarchRow()).not.toBeNull();
    }, BUILDER_WAIT);
    expect(screen.queryByText(FAILURE)).toBeNull();
  });

  it("draws a group read before at once on a cached page, with no request", async () => {
    await renderClosedTable();
    await move({
      filtering: { rules: [dateRule("2026-03-02", "2026-03-31")] },
    });
    await move({
      filtering: { rules: [dateRule("2026-03-01", "2026-03-31")] },
    });
    clickYear();
    await waitFor(() => {
      expect(queryMarchRow()).not.toBeNull();
    }, BUILDER_WAIT);
    await settle();
    await move({
      filtering: { rules: [dateRule("2026-03-02", "2026-03-31")] },
    });
    const sent = countRequests();

    await move({
      filtering: { rules: [dateRule("2026-03-01", "2026-03-31")] },
    });

    expect(queryMarchRow()).not.toBeNull();
    expect(countRequests()).toBe(sent);
  });

  it("draws nothing open, and reads no more, after a fast Expand all then Collapse all", async () => {
    await renderClosedTable();
    const held = readServedApi().hold("groupPages");

    await pickFacetAction("Year", "Expand all");
    await held.requested;
    await pickFacetAction("Year", "Collapse all");
    const sent = countRequests();
    held.release();
    await runPageClock(500);
    await settle();

    expect(queryMarchRow()).toBeNull();
    expect(countRequests()).toBe(sent);
    expect(getRenderedRouter().state.location.search).not.toHaveProperty(
      "open",
    );
    expect(screen.queryByText(FAILURE)).toBeNull();
  });
});
