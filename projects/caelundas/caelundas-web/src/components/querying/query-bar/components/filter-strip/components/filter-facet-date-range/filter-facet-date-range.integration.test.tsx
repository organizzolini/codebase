import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { findToolbar } from "../../../../../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../../../../../testing/render-route";
import { getRouter } from "../../../../../../../router";

vi.mock(import("../../../../../../../router"), async (importOriginal) => {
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

  it("opens from the title and applies a half-year to the table's window", async () => {
    await renderCalendarRoute(
      "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
    );
    await openFromTitle();
    fireEvent.click(screen.getByRole("button", { name: "Half-year" }));
    fireEvent.click(screen.getByRole("button", { name: "H2" }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        layout: "table",
        "layout.date": "2026-07-01",
        "layout.end": "2026-12-31",
      });
    });
    await waitFor(() => {
      expect(screen.queryByTestId("date-picker-panel")).toBeNull();
    });
  });

  it("picks a whole month from the grid at once", async () => {
    await renderCalendarRoute(
      "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
    );
    await openFromTitle();
    fireEvent.click(screen.getByRole("button", { name: "Month" }));
    fireEvent.click(screen.getByRole("button", { name: "Apr" }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        "layout.date": "2026-04-01",
      });
      expect(readSearch()["layout.end"]).toBeUndefined();
    });
  });

  it("applies a day's range with two clicks, closing on the second", async () => {
    await renderCalendarRoute(
      "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
    );
    await openFromTitle();
    fireEvent.click(screen.getByRole("button", { name: /March 10th, 2026/u }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        "layout.date": "2026-03-10",
        "layout.end": "2026-03-10",
      });
    });

    expect(screen.queryByTestId("date-picker-panel")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /March 20th, 2026/u }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        "layout.date": "2026-03-10",
        "layout.end": "2026-03-20",
      });
    });
    await waitFor(() => {
      expect(screen.queryByTestId("date-picker-panel")).toBeNull();
    });
  });

  it("applies a week from its button", async () => {
    await renderCalendarRoute(
      "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
    );
    await openFromTitle();
    fireEvent.click(screen.getByRole("button", { name: "Week" }));
    fireEvent.click(screen.getByRole("button", { name: "Mar 8 – 14" }));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({
        "layout.date": "2026-03-08",
        "layout.end": "2026-03-14",
      });
    });
  });

  it("offers no Day or Week mode in the month layout", async () => {
    await renderCalendarRoute("/?layout=month&layout.date=2026-03-15");
    await findToolbar();
    fireEvent.click(
      within(await screen.findByTestId("filter-strip")).getByRole("button", {
        name: /^March 2026$/u,
      }),
    );
    const picker = within(await screen.findByTestId("date-picker-panel"));

    expect(picker.queryByRole("button", { name: "Day" })).toBeNull();
    expect(picker.queryByRole("button", { name: "Week" })).toBeNull();
    expect(picker.getByRole("button", { name: "Half-year" })).toBeDefined();
    expect(screen.queryByTestId("date-picker-presets")).toBeNull();
    expect(screen.queryByTestId("date-picker-time-fields")).toBeNull();
  });

  it("picks weekdays under the picker, written to the filter in the link", async () => {
    await renderCalendarRoute("/?layout=month&layout.date=2026-03-15");
    await findToolbar();
    fireEvent.click(
      within(await screen.findByTestId("filter-strip")).getByRole("button", {
        name: /^March 2026$/u,
      }),
    );

    const panel = await screen.findByTestId("filter-facet-date-range");

    fireEvent.click(await within(panel).findByText("Monday"));

    await waitFor(() => {
      expect(readSearch()["filter"]).toMatchObject({
        rules: expect.arrayContaining([
          expect.objectContaining({ path: ["weekday"], value: ["1"] }),
        ]),
      });
    });

    expect(screen.queryByTestId("date-picker-panel")).not.toBeNull();
  });

  it("moves the days from the arrows beside the range button", async () => {
    await renderCalendarRoute("/?layout=month&layout.date=2026-03-15");
    await findToolbar();
    fireEvent.click(
      within(await screen.findByTestId("filter-strip")).getByRole("button", {
        name: "Next",
      }),
    );

    await waitFor(() => {
      expect(readSearch()["layout.date"]).toBe("2026-04-15");
    });
  });

  it("jumps back to today from the Today button beside the arrows", async () => {
    await renderCalendarRoute("/?layout=month&layout.date=2026-03-15");
    await findToolbar();
    fireEvent.click(
      within(await screen.findByTestId("filter-strip")).getByRole("button", {
        name: "Today",
      }),
    );

    await waitFor(() => {
      expect(readSearch()["layout.date"]).not.toBe("2026-03-15");
    });
  });
});
