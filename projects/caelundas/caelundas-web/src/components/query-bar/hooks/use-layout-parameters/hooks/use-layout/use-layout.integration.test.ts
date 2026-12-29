import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ROOT_SLUG } from "../../../../../../../testing/calendar/calendar-builders";
import {
  findToolbar,
  openAttributeRow,
  openStripMenu,
  tickAttributeRow,
} from "../../../../../../../testing/calendar/calendar-page";
import {
  dateParameter,
  dateRule,
  filterRule,
} from "../../../../../../../testing/event-filters";
import { renderCalendarRoute } from "../../../../../../../testing/render-route";
import { getRouter } from "../../../../../../router";

vi.mock(import("../../../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    getRouter: vi.fn<typeof original.getRouter>(() => original.getRouter()),
  };
});

/**
 * Opens the picker from the date range button, which names the period it shows.
 */
async function openFromTitle(): Promise<void> {
  const toolbar = await findToolbar();
  const title = await screen.findByRole("button", {
    name: /^2026-03-01 – 2026-03-30$/u,
  });

  expect(toolbar.contains(title)).toBe(true);

  fireEvent.click(title);
  await screen.findByTestId("date-picker-panel");
}

/**
 * The search of the router the last render was given.
 */
function readSearch(): Readonly<Record<string, unknown>> {
  const router: ReturnType<typeof getRouter> | undefined = vi
    .mocked(getRouter)
    .mock.results.at(-1)?.value;

  return router?.state.location.search ?? {};
}

vi.setConfig({ testTimeout: 30_000 });

describe("date range facet in the Filter strip", () => {
  afterEach(() => {
    cleanup();
  });

  it("opens from the title and applies a year to the table's window", async () => {
    await renderCalendarRoute(
      `/?layout=table&${dateParameter("2026-03-01", "2026-03-30")}`,
    );
    await openFromTitle();

    expect(screen.queryByRole("button", { name: "Half-year" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Year" }));
    fireEvent.click(screen.getByRole("button", { name: "2026" }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        filtering: { rules: [dateRule("2026-01-01", "2026-12-31")] },
        layout: "table",
      });
    });
    await waitFor(() => {
      expect(screen.queryByTestId("date-picker-panel")).toBeNull();
    });
  });

  it("picks a whole month from the grid at once", async () => {
    await renderCalendarRoute(
      `/?layout=table&${dateParameter("2026-03-01", "2026-03-30")}`,
    );
    await openFromTitle();
    fireEvent.click(screen.getByRole("button", { name: "Month" }));
    fireEvent.click(screen.getByRole("button", { name: "Apr" }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        filtering: { rules: [dateRule("2026-04-01", "2026-04-30")] },
      });
    });
  });

  it("applies a day's range with two clicks, closing on the second", async () => {
    await renderCalendarRoute(
      `/?layout=table&${dateParameter("2026-03-01", "2026-03-30")}`,
    );
    await openFromTitle();
    fireEvent.click(screen.getByRole("button", { name: /March 10th, 2026/u }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        filtering: { rules: [dateRule("2026-03-10", "2026-03-10")] },
      });
    });

    expect(screen.queryByTestId("date-picker-panel")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /March 20th, 2026/u }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        filtering: { rules: [dateRule("2026-03-10", "2026-03-20")] },
      });
    });
    await waitFor(() => {
      expect(screen.queryByTestId("date-picker-panel")).toBeNull();
    });
  });

  it("applies a week from its button", async () => {
    await renderCalendarRoute(
      `/?layout=table&${dateParameter("2026-03-01", "2026-03-30")}`,
    );
    await openFromTitle();
    fireEvent.click(screen.getByRole("button", { name: "Week" }));
    fireEvent.click(screen.getByRole("button", { name: "Mar 8 – 14" }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        filtering: { rules: [dateRule("2026-03-08", "2026-03-14")] },
      });
    });
  });

  it("offers no Day, Week, or Half-year mode in the month layout", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-15")}`,
    );
    await findToolbar();
    fireEvent.click(
      within(await screen.findByRole("group", { name: "Filter" })).getByRole(
        "button",
        {
          name: /^March 2026$/u,
        },
      ),
    );
    const picker = within(await screen.findByTestId("date-picker-panel"));

    expect(picker.queryByRole("button", { name: "Day" })).toBeNull();
    expect(picker.queryByRole("button", { name: "Week" })).toBeNull();
    expect(picker.queryByRole("button", { name: "Half-year" })).toBeNull();
    expect(picker.getByRole("button", { name: "Year" })).toBeDefined();
    expect(screen.queryByTestId("date-picker-presets")).toBeNull();
    expect(screen.queryByTestId("date-picker-time-fields")).toBeNull();
  });

  it("offers weekdays in the main Filter menu rather than inside the date picker", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-15")}`,
    );
    await findToolbar();
    const filterStrip = within(
      await screen.findByRole("group", { name: "Filter" }),
    );

    fireEvent.click(filterStrip.getByRole("button", { name: /^March 2026$/u }));

    const panel = await screen.findByTestId("date-facet");

    expect(
      within(panel).queryByPlaceholderText("Search weekdays..."),
    ).toBeNull();

    await openStripMenu("Filter");
    await openAttributeRow(ROOT_SLUG);
    await openAttributeRow("weekday");
    await tickAttributeRow("weekday-1");

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        filtering: {
          rules: [
            filterRule("weekday", "IS", ["weekday-1"]),
            dateRule("2026-03-15"),
          ],
        },
      });
    });
  });

  it("moves the days from the arrows beside the range button", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-15")}`,
    );
    await findToolbar();
    fireEvent.click(
      within(await screen.findByRole("group", { name: "Filter" })).getByRole(
        "button",
        {
          name: "Next",
        },
      ),
    );

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        filtering: { rules: [dateRule("2026-03-29", "2026-05-02")] },
      });
    });
  });

  it("jumps back to today from the Today button beside the arrows", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-15")}`,
    );
    await findToolbar();
    fireEvent.click(
      within(await screen.findByRole("group", { name: "Filter" })).getByRole(
        "button",
        {
          name: "Today",
        },
      ),
    );

    await waitFor(() => {
      expect(readSearch()["filtering"]).not.toStrictEqual([
        dateRule("2026-03-15"),
      ]);
    });
  });
});
