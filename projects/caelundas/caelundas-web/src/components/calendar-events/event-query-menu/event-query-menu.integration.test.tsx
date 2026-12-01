import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createBusyEvents,
  FIXTURE_EVENTS,
} from "../../../../testing/calendar/calendar-fixture";
import { findDayCell } from "../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../testing/render-route";

// Each test renders the whole route, which a slow runner needs time for.
vi.setConfig({ testTimeout: 30_000 });

/**
 * The pills of a list of open events whose text holds a name, opening every closed group chip first.
 */
async function findPills(name: string): Promise<HTMLElement[]> {
  for (const chip of await screen.findAllByTestId("calendar-group-chip")) {
    if (chip.getAttribute("aria-expanded") === "false") {
      fireEvent.click(chip);
    }
  }

  const lists = await screen.findAllByTestId("calendar-group-list");

  return lists
    .flatMap((list) => [...list.querySelectorAll("li")])
    .filter((item) => item.textContent.includes(name));
}

/**
 * Right clicks the box an event's menu hangs on, as a browser does for a click on the event's surface away from its chip. The box must fill the surface, as a click on a part of the surface outside it opens nothing.
 */
function rightClick(surface: Element | undefined): void {
  const trigger = surface?.querySelector("[data-testid=event-query-trigger]");

  expect(trigger?.className).toMatch(/\b(?:flex|block)\b/u);
  expect(trigger?.className).not.toContain("contents");

  fireEvent.contextMenu(trigger ?? document.body);
}

describe("the event menu on every surface", () => {
  it("opens from the box of a time-grid event in the week", async () => {
    await renderCalendarRoute("/?view=week&date=2026-03-04");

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
    await renderCalendarRoute("/?view=day&date=2026-03-04");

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
  it.each(["", "e"])(
    "opens from the pill of an event in the all-day row (state %j)",
    async (state) => {
      await renderCalendarRoute(`/?view=week&date=2026-03-04&ad=${state}`);

      const [pill] = await findPills("Mercury");

      rightClick(pill);

      await expect(screen.findByText("Group by")).resolves.toBeDefined();
      expect(screen.getByText("Sort by")).toBeDefined();
      expect(screen.getByText("Filter by")).toBeDefined();
    },
  );

  it("opens from the pill of an event in a month cell", async () => {
    await renderCalendarRoute("/?date=2026-03-01");

    const [pill] = await findPills("Mars Conjunct Venus");

    rightClick(pill);

    await expect(screen.findByText("Group by")).resolves.toBeDefined();
    expect(screen.getByText("Sort by")).toBeDefined();
    expect(screen.getByText("Filter by")).toBeDefined();
  });

  it("opens from the pill of an event in an opened group card", async () => {
    await renderCalendarRoute("/?date=2026-03-01", {
      api: {
        events: [
          ...FIXTURE_EVENTS,
          ...createBusyEvents("2026-03-12T14:00:00.000Z", 3),
        ],
      },
    });

    const cell = await findDayCell("2026-03-12");

    for (const chip of within(cell).getAllByTestId("calendar-group-chip")) {
      if (chip.getAttribute("aria-expanded") === "false") {
        fireEvent.click(chip);
      }
    }

    const [pill] = await findPills("Busy Event");

    rightClick(pill);

    await expect(screen.findByText("Group by")).resolves.toBeDefined();
    expect(screen.getByText("Sort by")).toBeDefined();
    expect(screen.getByText("Filter by")).toBeDefined();
  });
});
