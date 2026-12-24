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
  readCalendarLayout,
} from "../../../../../../../testing/calendar/calendar-page";
import { monthParameter } from "../../../../../../../testing/event-filters";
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

  it("nests the layouts under Calendar and Database, all open, around one Timeline row", async () => {
    await renderCalendarRoute(`/?${monthParameter("2026-03-01")}&layout=table`);

    for (const value of [
      "group:calendar",
      "group:database",
      "calendar-month",
      "timeline",
      "totals",
    ]) {
      await expect(findLayoutOption(value)).resolves.toBeTruthy();
    }
  });

  it("writes the layout to the link, snapping no days for the timeline, and the facet names it", async () => {
    await renderCalendarRoute(`/?${monthParameter("2026-03-01")}&layout=table`);
    await pickCalendarLayout("Timeline");

    await waitFor(() => {
      expect(readSearch()).toMatchObject({ layout: "timeline" });
    });

    await expect(readCalendarLayout()).resolves.toBe("Timeline");
  });

  it("draws a row of the Group and the Display menus as the Sort menu's", async () => {
    await renderCalendarRoute(`/?${monthParameter("2026-03-01")}&layout=table`);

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
    // Group, Display and Sort are the shared strips, drawn by the shared tree.
    const group = await classesOfFirstRow("Group");
    const sort = await classesOfFirstRow("Sort");

    await expect(classesOfFirstRow("Display")).resolves.toBe(sort);
    expect(group).toBe(sort);
  });

  it("keeps the menu open on a pick, so the next pick is one press away", async () => {
    await renderCalendarRoute(`/?${monthParameter("2026-03-01")}&layout=table`);
    fireEvent.click(await findLayoutOption("calendar-week"));

    await waitFor(() => {
      expect(readSearch()).toMatchObject({ layout: "calendar-week" });
    });

    expect(screen.queryByLabelText("Layout menu")).not.toBeNull();
  });
});
