import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createBusyEvents,
  FIXTURE_EVENTS,
} from "../../../../../../../testing/calendar/calendar-fixture";
import { findDayCell } from "../../../../../../../testing/calendar/calendar-page";
import { dateParameter } from "../../../../../../../testing/event-filters";
import {
  readLinkSearch,
  renderCalendarRoute,
} from "../../../../../../../testing/render-route";

// Each test renders the whole route, which a slow runner needs time for.
vi.setConfig({ testTimeout: 30_000 });

/**
 * The pills of open events whose text holds a name, opening each closed group pill as groups load.
 */
async function findPills(
  name: string,
  scope: HTMLElement = document.body,
): Promise<HTMLElement[]> {
  return waitFor(
    () => {
      for (const pill of within(scope).queryAllByTestId(
        "calendar-group-pill",
      )) {
        if (pill.getAttribute("aria-expanded") === "false") {
          fireEvent.click(pill);
        }
      }

      const items = within(scope)
        .queryAllByTestId("calendar-group-list")
        .flatMap((list) => [...list.querySelectorAll("li")])
        .filter(
          (item) =>
            item.textContent.includes(name) &&
            item.querySelector("[data-testid=event-query-trigger]") !== null,
        );

      expect(items.length).toBeGreaterThan(0);

      return items;
    },
    { timeout: 10_000 },
  );
}

/**
 * Right clicks an event's menu box as a browser does; the box must fill the surface.
 */
function rightClick(surface: Element | undefined): void {
  const trigger = surface?.querySelector("[data-testid=event-query-trigger]");

  expect(trigger?.className).toMatch(/\b(?:flex|block)\b/u);
  expect(trigger?.className).not.toContain("contents");

  fireEvent.contextMenu(trigger ?? document.body);
}

describe("the event menu on every surface", () => {
  it("opens from the box of a time-grid event in the week", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-week&${dateParameter("2026-03-04")}`,
    );

    rightClick(
      await screen.findByRole("button", {
        name: /^Mars Conjunct Venus, 10:20\sAM/u,
      }),
    );

    await expect(screen.findByText("Group by")).resolves.toBeDefined();
    expect(screen.getByText("Sort by")).toBeDefined();
    expect(screen.getByText("Filter by")).toBeDefined();
  });

  it("opens from the box of a time-grid event in the day", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-day&${dateParameter("2026-03-04")}`,
    );

    rightClick(
      await screen.findByRole("button", {
        name: /^Mars Conjunct Venus, 10:20\sAM/u,
      }),
    );

    await expect(screen.findByText("Group by")).resolves.toBeDefined();
    expect(screen.getByText("Sort by")).toBeDefined();
    expect(screen.getByText("Filter by")).toBeDefined();
  });

  // The contracted row shows counts only, so it has no pill to open.
  it.each(["", "all-day-expanded"])(
    "opens from the pill of an event in the all-day row (state %j)",
    async (state) => {
      await renderCalendarRoute(
        `/?layout=calendar-week&${dateParameter("2026-03-04")}&display=${encodeURIComponent(JSON.stringify(state === "" ? [] : ["colors", state]))}`,
      );

      const [pill] = await findPills("Mercury");

      rightClick(pill);

      await expect(screen.findByText("Group by")).resolves.toBeDefined();
      expect(screen.getByText("Sort by")).toBeDefined();
      expect(screen.getByText("Filter by")).toBeDefined();
    },
  );

  it("opens from the pill of an event in a month cell", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

    const [pill] = await findPills(
      "Mars Conjunct Venus",
      await findDayCell("2026-03-04"),
    );

    rightClick(pill);

    await expect(screen.findByText("Group by")).resolves.toBeDefined();
    expect(screen.getByText("Sort by")).toBeDefined();
    expect(screen.getByText("Filter by")).toBeDefined();
  });

  it("opens from the pill of an event in an opened group card", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`, {
      api: {
        events: [
          ...FIXTURE_EVENTS,
          ...createBusyEvents("2026-03-12T14:00:00.000Z", 3),
        ],
      },
    });

    const cell = await findDayCell("2026-03-12");

    for (const pill of within(cell).getAllByTestId("calendar-group-pill")) {
      if (pill.getAttribute("aria-expanded") === "false") {
        fireEvent.click(pill);
      }
    }

    const [pill] = await findPills("Busy Event", cell);

    rightClick(pill);

    // The busy events have no attributes, and a month offers no period to group by.
    await expect(screen.findByText("Sort by")).resolves.toBeDefined();
    expect(screen.queryByText("Group by")).toBeNull();
    expect(screen.getByText("Filter by")).toBeDefined();
  });

  it.each([
    ["Group by", "grouping"],
    ["Sort by", "sorting"],
    ["Filter by", "filtering"],
  ])(
    "changes the link's %s levels by a field ticked in the menu",
    async (section, parameter) => {
      await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

      const [pill] = await findPills(
        "Mars Conjunct Venus",
        await findDayCell("2026-03-04"),
      );

      rightClick(pill);
      fireEvent.click(await screen.findByRole("menuitem", { name: section }));

      const row = await waitFor(() => {
        // The first level holds the fields; a value shares this one's name.
        const field = screen
          .getAllByRole("treeitem", { name: "Simple Aspect" })
          .find((item) => item.getAttribute("aria-level") === "1");

        if (field === undefined) {
          throw new Error("No field named Simple Aspect");
        }

        return field;
      });

      fireEvent.click(
        within(row).queryAllByTestId("query-option-box")[0] ?? row,
      );

      await waitFor(() => {
        expect(JSON.stringify(readLinkSearch()[parameter])).toContain(
          "simple-aspect",
        );
      });
    },
  );
});
