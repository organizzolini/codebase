import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  findLayoutOption,
  findToolbar,
  pickCalendarLayout,
  pickTimelineScale,
  readCalendarLayout,
} from "../../../../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../../../../testing/render-route";
import { getRouter } from "../../../../../../router";

// The route helper keeps no router, so the one each render builds is kept for
// its location.
vi.mock(import("../../../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(() => original.getRouter()) };
});

/**
 * The search of the router the last render was given.
 */
function readSearch(): Readonly<Record<string, unknown>> {
  const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

  return router?.state.location.search ?? {};
}

// Each test renders the whole route, which a loaded continuous integration
// runner needs seconds for.
vi.setConfig({ testTimeout: 30_000 });

describe("layout menu", () => {
  afterEach(() => {
    cleanup();
  });

  it("nests the layouts under Calendar, Timeline and Database, all open", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01&layout=table");

    for (const value of [
      "group:calendar",
      "group:timeline",
      "group:database",
      "layout:calendar-month",
      "scale:year",
      "layout:totals",
    ]) {
      await expect(findLayoutOption(value)).resolves.toBeTruthy();
    }
  });

  it("writes the layout and the timeline's scale to the link, and the facet names the layout", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01&layout=table");
    await pickCalendarLayout("Timeline");

    await waitFor(() => {
      expect(readSearch()).toMatchObject({ layout: "timeline" });
    });

    await expect(readCalendarLayout()).resolves.toBe("Timeline");

    await pickTimelineScale("Year");

    await waitFor(() => {
      expect(readSearch()).toMatchObject({ "layout.scale": "year" });
    });
  });

  it("draws a row of the Layout menu as the Group menu's, and of the Display menu as the Sort menu's", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01&layout=table");

    const toolbar = await findToolbar();
    const classesOfFirstRow = async (menu: string): Promise<string> => {
      fireEvent.click(within(toolbar).getByRole("button", { name: menu }));

      const list = await screen.findByLabelText(`${menu} menu`);
      const [row] = await within(list).findAllByTestId("query-option");

      fireEvent.keyDown(document.body, { key: "Escape" });
      await waitFor(() => {
        expect(screen.queryByLabelText(`${menu} menu`)).toBeNull();
      });

      return row?.className ?? "";
    };
    const group = await classesOfFirstRow("Group");

    await expect(classesOfFirstRow("Layout")).resolves.toBe(group);

    // Display and Sort are the shared strips, drawn by the shared tree.
    const sort = await classesOfFirstRow("Sort");

    await expect(classesOfFirstRow("Display")).resolves.toBe(sort);
  });

  it("keeps the menu open on a pick, so the next pick is one press away", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01&layout=table");
    fireEvent.click(await findLayoutOption("layout:calendar-week"));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({ layout: "calendar-week" });
    });

    expect(screen.queryByLabelText("Layout menu")).not.toBeNull();
  });
});
