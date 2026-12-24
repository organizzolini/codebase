import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { readServedApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  BUILDER_WAIT,
  findToolbar,
  pickCalendarLayout,
} from "../../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../../testing/render-route";
import { getRouter } from "../../../../router";

// The route helper builds its own router, so the one it built is kept to read the link from.
vi.mock(import("../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

// Tested through the `/` route, as the page uses it; each test needs over 5 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 45_000 });

const ALL_EVENTS = encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
);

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

describe("the link's grouping", () => {
  describe("event grouping", () => {
    it("starts the table grouped by Tags unless told otherwise", async () => {
      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-04&filter=${ALL_EVENTS}`,
      );

      await expect(readGrouping()).resolves.toBe("GroupTags");
    });

    it("starts the table with the tag roots as its first rows, then the tags beneath each", async () => {
      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-04&filter=${ALL_EVENTS}`,
      );
      const api = readServedApi();

      await waitFor(() => {
        // The first level alone, of the four the tag roots give.
        expect(api.requests.calendarEvents.at(-1)?.grouping).toHaveLength(1);
      });

      // The roots head the rows, and open Aspect to show the tags beneath it.
      fireEvent.click(await screen.findByRole("button", { name: "Aspect" }));

      await expect(
        screen.findByRole("button", { name: "Simple" }),
      ).resolves.toBeDefined();
    });

    it("reads the table's groups again with the grouping picked", async () => {
      await renderCalendarRoute(groupedLink("2026-03-04", [["aspect"]]));
      const api = readServedApi();

      // A root opens to show the tags beneath it.
      await openGroupBy();
      fireEvent.click(findRow("Element"));
      fireEvent.click(await waitFor(() => findRow("Fire")));

      // Only the first of the levels picked is sent: an open group reads the next.
      await waitFor(() => {
        expect(
          api.requests.calendarEvents.map((request) => request.grouping),
        ).toContainEqual([["aspect"]]);
      });

      await waitFor(async () => {
        await expect(readGrouping()).resolves.toContain("Fire");
      }, BUILDER_WAIT);
    });

    it("restores the grouping a link holds", async () => {
      await renderCalendarRoute(
        groupedLink("2026-03-04", [["body"], ["aspect_simple"]]),
      );

      await expect(readGrouping()).resolves.toBe("GroupBodySimple");
    });

    it("returns to the Tags facet when the last level is removed from the link", async () => {
      await renderCalendarRoute(groupedLink("2026-03-04", [["aspect"]]));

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

    it("carries the grouping from the table to the timeline", async () => {
      await renderCalendarRoute(groupedLink("2026-03-04", [["weekday"]]));

      await pickCalendarLayout("Timeline");

      await expect(
        screen.findByTestId("layout-timeline"),
      ).resolves.toBeDefined();

      await expect(readGrouping()).resolves.toBe(
        "GroupStart / WeekdayMonthDay",
      );
    });

    it.each(["Charts", "Totals"])(
      "keeps a closed group closed through the %s layout and back to the table",
      async (layout) => {
        await renderCalendarRoute(
          `/?layout=table&layout.date=2026-03-04&filter=${ALL_EVENTS}`,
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
        `/?layout=calendar-month&layout.date=2026-03-04&filter=${ALL_EVENTS}`,
      );

      await expect(readGrouping()).resolves.toBe("GroupMonthWeekDayTags");
    });
  });

  /**
   * Waits for the Group list to be open, which a pick must never close.
   */
  async function expectMenuOpen(): Promise<void> {
    await expect(screen.findByTestId("query-menu-tree")).resolves.toBeDefined();
  }

  /**
   * The row of the open Group list with a name.
   */
  function findRow(name: string): HTMLElement {
    const row = within(screen.getByTestId("query-menu-tree"))
      .getAllByRole("treeitem")
      .find((item) => item.textContent.trim().startsWith(name));

    if (row === undefined) {
      throw new Error(`No row named ${name}`);
    }

    return row;
  }

  /**
   * The tags the link's grouping picks, in order.
   */
  function readGroupedTags(): string[] {
    const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

    if (router === undefined) {
      return [];
    }

    const group: unknown = router.state.location.search.group;
    return Array.isArray(group) ? (group as string[][]).flat() : [];
  }

  /**
   * The open link's parameters.
   */
  function readSearch(): Record<string, unknown> {
    const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

    return { ...router?.state.location.search };
  }

  describe("the Group menu from the default", () => {
    it("stays open across every pick, from the first to the last", async () => {
      await renderCalendarRoute(
        `/?layout.date=2026-03-01&filter=${ALL_EVENTS}`,
      );

      const strip = await screen.findByTestId("group-strip");

      fireEvent.click(within(strip).getByRole("button", { name: "Tags" }));
      await expectMenuOpen();

      // The default groups by the roots' children, not by each root itself.
      expect(findRow("Sign").getAttribute("aria-checked")).toBe("false");

      fireEvent.click(findRow("Sign"));
      fireEvent.click(await waitFor(() => findRow("Transit")));

      await waitFor(() => {
        expect(readGroupedTags()).toStrictEqual(["sign_transit_full"]);
      });
      await expectMenuOpen();

      fireEvent.click(findRow("Aries"));

      await waitFor(() => {
        expect(readGroupedTags()).toStrictEqual([
          "sign_transit_full",
          "sign_zodiac_aries",
        ]);
      });
      await expectMenuOpen();

      expect(within(strip).getByText("2 Signs")).toBeDefined();

      fireEvent.click(findRow("Transit"));
      await waitFor(() => {
        expect(readGroupedTags()).toStrictEqual(["sign_zodiac_aries"]);
      });
      fireEvent.click(findRow("Aries"));

      await waitFor(() => {
        expect(readGroupedTags()).toStrictEqual([]);
      });
      await expectMenuOpen();
    });
  });

  describe("the Group facet beside the filter", () => {
    it("writes no filter rule when the grouping is narrowed to a tag", async () => {
      await renderCalendarRoute(
        `/?layout.date=2026-03-01&filter=${ALL_EVENTS}`,
      );

      const strip = await screen.findByTestId("group-strip");
      const before = readSearch()["filter"];

      fireEvent.click(within(strip).getByRole("button", { name: "Tags" }));
      await screen.findByTestId("query-menu-tree");
      fireEvent.click(findRow("Sign"));
      fireEvent.click(await waitFor(() => findRow("Transit")));

      await waitFor(() => {
        expect(readSearch()["group"]).toBeDefined();
      });

      expect(readSearch()["filter"]).toStrictEqual(before);
    });

    it("draws an event in none of the groups under Other", async () => {
      const group = encodeURIComponent(
        JSON.stringify([["body_planet_mercury"]]),
      );

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&filter=${ALL_EVENTS}&group=${group}`,
      );

      await waitFor(() => {
        expect(document.body.textContent).toContain("Other");
      });
    });
  });

  describe("a link of levels", () => {
    it("draws the levels it names, sending each as written", async () => {
      await renderCalendarRoute(
        groupedLink("2026-03-04", [["sign_zodiac_aries"], ["element_fire"]]),
      );

      await expect(readGrouping()).resolves.toBe("GroupAriesFire");
      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.at(-1)?.grouping,
        ).toStrictEqual([["sign_zodiac_aries"]]);
      });
    });
  });
});
