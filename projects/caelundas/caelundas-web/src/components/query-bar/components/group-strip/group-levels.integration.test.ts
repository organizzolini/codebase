import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { readServedApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  BUILDER_WAIT,
  findToolbar,
  pickCalendarLayout,
} from "../../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../../testing/render-route";

/**
 * The table's address for a day grouped by levels, with the grouping as a JSON search parameter.
 */
function groupedLink(date: string, grouping: unknown): string {
  return `/?layout=table&layout.date=${date}&group=${encodeURIComponent(JSON.stringify(grouping))}`;
}

/**
 * Opens the Group menu, a nested checklist of what to group by.
 */
async function openGroupBy(): Promise<HTMLElement> {
  fireEvent.click(
    within(
      await within(await findToolbar()).findByRole("group", { name: "Group" }),
    ).getByRole("button", { name: "Group" }),
  );

  return screen.findByTestId("query-menu-tree");
}

/**
 * The Group strip's button names: its button, then one facet per level of the grouping and each period the layout sets.
 */
async function readGrouping(): Promise<string> {
  const strip = await within(await findToolbar()).findByTestId("group-strip");

  return within(strip)
    .getAllByRole("button")
    .map((button) => button.textContent)
    .join("");
}

// Tested through the `/` route, as the page uses it; each test needs over 5 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 30_000 });

const ALL_EVENTS = `&filter=${encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
)}`;

describe("event grouping", () => {
  it("starts the table grouped by Event Type unless told otherwise", async () => {
    await renderCalendarRoute(
      `/?layout=table&layout.date=2026-03-04${ALL_EVENTS}`,
    );
    const api = readServedApi();

    await expect(readGrouping()).resolves.toBe("GroupEvent Type");
    await waitFor(() => {
      expect(api.requests.calendarEvents.at(-1)?.grouping).toHaveLength(1);
    });
    await expect(
      screen.findByRole("button", { name: "Simple Aspect" }),
    ).resolves.toBeDefined();
  });

  it("reads the table's groups again with the grouping picked", async () => {
    await renderCalendarRoute(
      `/?layout=table&layout.date=2026-03-04${ALL_EVENTS}`,
    );
    const api = readServedApi();

    fireEvent.click(
      within(await openGroupBy()).getByRole("checkbox", { name: "Element" }),
    );

    await waitFor(() => {
      expect(
        api.requests.calendarEvents.map((request) => request.grouping),
      ).toContainEqual([["element"]]);
    });

    await expect(
      screen.findByRole("button", { name: "Fire" }, BUILDER_WAIT),
    ).resolves.toBeDefined();
    await expect(readGrouping()).resolves.toBe("GroupElement");
  });

  it("restores the grouping a link holds", async () => {
    await renderCalendarRoute(
      groupedLink("2026-03-04", [
        { field: "tag:body" },
        { field: "tag:simple-aspect", tags: ["simple-aspect_square"] },
      ]),
    );

    await expect(readGrouping()).resolves.toBe("GroupBodySquare");
  });

  it("returns to the default facet when the last level is removed from the link", async () => {
    await renderCalendarRoute(
      groupedLink("2026-03-04", [{ field: "tag:body" }]),
    );

    fireEvent.click(
      await within(await findToolbar()).findByRole("button", {
        name: "Body options",
      }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(async () => {
      await expect(readGrouping()).resolves.toBe("GroupEvent Type");
    }, BUILDER_WAIT);
  });

  it.each([
    { expected: "GroupEvent Type", group: "not-a-grouping" },
    {
      expected: "GroupStart / Month",
      group: [{ field: "tag:moon" }, { field: "month" }],
    },
    {
      expected: "GroupSimple AspectStart / Month",
      group: [
        { depth: 0, field: "tag:simple-aspect" },
        { field: 7 },
        { field: "month" },
      ],
    },
    {
      expected: "GroupElementStart / MonthBody",
      group: [
        { field: "tag:element" },
        { field: "month" },
        { field: "tag:body" },
        { field: "hour" },
      ],
    },
  ])(
    "falls back quietly from a stale grouping to $expected",
    async ({ expected, group }) => {
      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-04${ALL_EVENTS}&group=${encodeURIComponent(JSON.stringify(group))}`,
      );

      await expect(readGrouping()).resolves.toBe(expected);
    },
  );

  it("carries the grouping from the table to the timeline", async () => {
    await renderCalendarRoute(
      groupedLink("2026-03-04", [{ field: "weekday" }]),
    );

    await pickCalendarLayout("Timeline");

    await expect(screen.findByTestId("layout-timeline")).resolves.toBeDefined();

    await expect(readGrouping()).resolves.toBe("GroupStart / WeekdayMonthDay");
  });

  it.each(["Charts", "Totals"])(
    "keeps a closed group closed through the %s layout and back to the table",
    async (layout) => {
      await renderCalendarRoute(
        `${groupedLink("2026-03-04", [
          { field: "tag:event-type" },
          { field: "tag:body" },
        ])}${ALL_EVENTS}`,
      );
      const findOuter = async (): Promise<HTMLElement> =>
        screen.findByRole("button", { name: "Simple Aspect" }, BUILDER_WAIT);

      // Nothing is open at first: Simple Aspect opens to show Mars, which is then opened and closed.
      fireEvent.click(await findOuter());

      const mars = await screen.findByRole("button", { name: "Mars" });

      fireEvent.click(mars);
      await waitFor(() => {
        expect(mars.getAttribute("aria-expanded")).toBe("true");
      });
      fireEvent.click(mars);
      await waitFor(() => {
        expect(mars.getAttribute("aria-expanded")).toBe("false");
      });

      await pickCalendarLayout(layout);
      await screen.findByTestId(`layout-database-${layout.toLowerCase()}`);
      await pickCalendarLayout("Table");

      const back = await screen.findByRole("button", { name: "Mars" });

      expect(back.getAttribute("aria-expanded")).toBe("false");
    },
  );

  it("colors the month by the first group, Event Type unless told otherwise", async () => {
    await renderCalendarRoute(
      `/?layout=month&layout.date=2026-03-04${ALL_EVENTS}`,
    );

    await expect(readGrouping()).resolves.toBe("GroupMonthWeekDayEvent Type");
  });
});
