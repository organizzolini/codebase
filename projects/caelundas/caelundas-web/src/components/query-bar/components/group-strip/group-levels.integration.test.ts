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
  it("starts the table grouped by Tags unless told otherwise", async () => {
    await renderCalendarRoute(
      `/?layout=table&layout.date=2026-03-04${ALL_EVENTS}`,
    );

    await expect(readGrouping()).resolves.toBe("GroupTags");
  });

  it("starts the table with the tag roots as its first rows, then the tags beneath each", async () => {
    await renderCalendarRoute(
      `/?layout=table&layout.date=2026-03-04${ALL_EVENTS}`,
    );
    const api = readServedApi();

    await waitFor(() => {
      expect(
        api.requests.groupPages
          .at(-1)
          ?.grouping?.levels?.map((level) => level.depth),
      ).toStrictEqual([undefined, 1, 2, 3]);
    });

    // The roots head the rows, and open Aspect to show the tags beneath it.
    fireEvent.click(await screen.findByRole("button", { name: "Aspect" }));

    await expect(
      screen.findByRole("button", { name: "Simple" }),
    ).resolves.toBeDefined();
  });

  it("reads the table's groups again with the grouping picked", async () => {
    await renderCalendarRoute(
      groupedLink("2026-03-04", [{ field: "tag:aspect" }]),
    );
    const api = readServedApi();

    // A root has no box of its own: its menu picks the tags beneath it.
    fireEvent.click(
      within(await openGroupBy()).getByRole("button", {
        name: "Group by tags beneath Element",
      }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: "Group by leaves" }),
    );

    // The tags picked also own a filter rule, which reads the groups once more.
    await waitFor(() => {
      expect(
        api.requests.groupPages.some(
          (request) => request.grouping?.levels?.length === 2,
        ),
      ).toBe(true);
    });

    const grouped = api.requests.groupPages.find(
      (request) => request.grouping?.levels?.length === 2,
    );

    expect(grouped?.grouping?.levels?.[1]).toMatchObject({
      field: "tag:element",
      tags: ["element_fire"],
    });

    await waitFor(async () => {
      await expect(readGrouping()).resolves.toContain("Fire");
    }, BUILDER_WAIT);
  });

  it("restores the grouping a link holds", async () => {
    await renderCalendarRoute(
      groupedLink("2026-03-04", [
        { field: "tag:body" },
        { field: "tag:aspect", parent: "aspect_simple" },
      ]),
    );

    await expect(readGrouping()).resolves.toBe("GroupBodySimple");
  });

  it("returns to the Tags facet when the last level is removed from the link", async () => {
    await renderCalendarRoute(
      groupedLink("2026-03-04", [{ field: "tag:aspect" }]),
    );

    fireEvent.click(
      await within(await findToolbar()).findByRole("button", {
        name: "Aspect options",
      }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(async () => {
      await expect(readGrouping()).resolves.toBe("GroupTags");
    }, BUILDER_WAIT);
  });

  it.each([
    { expected: "GroupTags", group: "not-a-grouping" },
    {
      expected: "GroupStart / Month",
      group: [{ field: "tag:moon" }, { field: "month" }],
    },
    {
      expected: "GroupAspectStart / Month",
      group: [
        { depth: 0, field: "tag:aspect" },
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
        `/?layout=table&layout.date=2026-03-04${ALL_EVENTS}`,
      );

      // Nothing is open at first: Aspect opens to show Simple, which is then opened and closed.
      fireEvent.click(await screen.findByRole("button", { name: "Aspect" }));

      const simple = await screen.findByRole("button", { name: "Simple" });

      fireEvent.click(simple);
      await waitFor(() => {
        expect(simple.getAttribute("aria-expanded")).toBe("true");
      });
      fireEvent.click(simple);
      await waitFor(() => {
        expect(simple.getAttribute("aria-expanded")).toBe("false");
      });

      await pickCalendarLayout(layout);
      await screen.findByTestId(`layout-database-${layout.toLowerCase()}`);
      await pickCalendarLayout("Table");

      const back = await screen.findByRole("button", { name: "Simple" });

      expect(back.getAttribute("aria-expanded")).toBe("false");
    },
  );

  it("colors the month by the first group, shown as Tags", async () => {
    await renderCalendarRoute(
      `/?layout=month&layout.date=2026-03-04${ALL_EVENTS}`,
    );

    await expect(readGrouping()).resolves.toBe("GroupMonthWeekDayTags");
  });
});
