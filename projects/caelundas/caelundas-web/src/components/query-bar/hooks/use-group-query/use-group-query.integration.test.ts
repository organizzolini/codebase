import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { readServedApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  BUILDER_WAIT,
  findToolbar,
  getFieldRow,
  pickCalendarLayout,
} from "../../../../../testing/calendar/calendar-page";
import {
  dateParameter,
  monthParameter,
} from "../../../../../testing/event-filters";
import { renderCalendarRoute } from "../../../../../testing/render-route";
import { getRouter } from "../../../../router";

import type { LevelsGrouping } from "../../../calendar-frame/events-api.types";

// The route helper builds its own router, so the one it built is kept to read the link from.
vi.mock(import("../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

// Tested through the `/` route, as the page uses it; each test needs over 5 seconds on a loaded CI runner.
vi.setConfig({ testTimeout: 45_000 });

/**
 * The table's address for a day grouped by levels, with the grouping as a JSON search parameter.
 */
function groupedLink(date: string, grouping: LevelsGrouping): string {
  return `/?layout=table&${monthParameter(date)}&grouping=${encodeURIComponent(JSON.stringify(grouping))}`;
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
    it("starts the table grouped by Event Subtype unless told otherwise", async () => {
      await renderCalendarRoute(
        `/?layout=table&${monthParameter("2026-03-04")}`,
      );

      await expect(readGrouping()).resolves.toBe("GroupEvent Subtype");
    });

    it("starts the table with one row per event type", async () => {
      await renderCalendarRoute(
        `/?layout=table&${monthParameter("2026-03-04")}`,
      );
      const api = readServedApi();

      await waitFor(() => {
        expect(api.requests.calendarEvents.at(-1)?.grouping).toStrictEqual([
          ["event-subtype"],
        ]);
      });

      await expect(
        screen.findByRole("button", { name: "Sign Transit" }),
      ).resolves.toBeDefined();
    });

    it("reads the table's groups again with the grouping picked", async () => {
      await renderCalendarRoute(
        groupedLink("2026-03-04", { levels: ["simple-aspect"] }),
      );
      const api = readServedApi();

      await openGroupBy();
      fireEvent.click(
        within(getFieldRow("Element")).getByTestId("query-option-box"),
      );

      // Only the first of the levels picked is sent: an open group reads the next.
      await waitFor(() => {
        expect(
          api.requests.calendarEvents.map((request) => request.grouping),
        ).toContainEqual([["simple-aspect"]]);
      });

      await waitFor(async () => {
        await expect(readGrouping()).resolves.toContain("Element");
      }, BUILDER_WAIT);
    });

    it("restores the grouping a link holds", async () => {
      await renderCalendarRoute(
        groupedLink("2026-03-04", {
          filters: ["simple-aspect/simple-aspect-square"],
          levels: ["body", "simple-aspect"],
        }),
      );

      await expect(readGrouping()).resolves.toBe("GroupBodySquare");
    });

    it("returns to Event Subtype when the last level is removed from the link", async () => {
      await renderCalendarRoute(
        groupedLink("2026-03-04", { levels: ["simple-aspect"] }),
      );

      fireEvent.click(
        await within(await findToolbar()).findByRole("button", {
          name: "Simple Aspect options",
        }),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

      await waitFor(async () => {
        await expect(readGrouping()).resolves.toBe("GroupEvent Subtype");
      }, BUILDER_WAIT);
    });

    it("carries the grouping from the table to the timeline", async () => {
      await renderCalendarRoute(
        groupedLink("2026-03-04", { levels: ["weekday"] }),
      );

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
          `/?layout=table&${monthParameter("2026-03-04")}`,
        );

        // Nothing is open at first, so the group is opened and closed.
        const group = await screen.findByRole("button", {
          name: "Sign Transit",
        });

        fireEvent.click(group);
        await waitFor(() => {
          expect(group.getAttribute("aria-expanded")).toBe("true");
        });
        fireEvent.click(group);
        await waitFor(() => {
          expect(group.getAttribute("aria-expanded")).toBe("false");
        });

        await pickCalendarLayout(layout);
        await screen.findByTestId(`layout-database-${layout.toLowerCase()}`);
        await pickCalendarLayout("Table");

        const back = await screen.findByRole("button", {
          name: "Sign Transit",
        });

        expect(back.getAttribute("aria-expanded")).toBe("false");
      },
    );

    it("colors the month by the first group, shown as Event Subtype", async () => {
      await renderCalendarRoute(
        `/?layout=calendar-month&${dateParameter("2026-03-04")}`,
      );

      await expect(readGrouping()).resolves.toBe(
        "GroupMonthWeekDayEvent Subtype",
      );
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
   * The attributes the link's grouping picks, in order.
   */
  function readGroupedAttributes(): string[] {
    const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

    if (router === undefined) {
      return [];
    }

    const grouping = router.state.location.search.grouping as
      | LevelsGrouping
      | undefined;

    return (grouping?.filters ?? []).map((filter) =>
      filter.slice(filter.indexOf("/") + 1),
    );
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
      await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

      const strip = await screen.findByTestId("group-strip");

      fireEvent.click(
        within(strip).getByRole("button", { name: "Event Subtype" }),
      );
      await expectMenuOpen();

      const sign = getFieldRow("Sign");

      expect(sign.getAttribute("aria-checked")).toBe("false");

      // The arrow opens the field to its values, and picks nothing.
      fireEvent.keyDown(sign, { key: "ArrowRight" });
      fireEvent.click(await waitFor(() => findRow("Aries")));

      await waitFor(() => {
        expect(readGroupedAttributes()).toStrictEqual(["sign-aries"]);
      });
      await expectMenuOpen();

      fireEvent.click(findRow("Cancer"));

      await waitFor(() => {
        expect(readGroupedAttributes()).toStrictEqual([
          "sign-aries",
          "sign-cancer",
        ]);
      });
      await expectMenuOpen();

      expect(within(strip).getByText("2 of 2 Signs")).toBeDefined();

      fireEvent.click(findRow("Aries"));
      await waitFor(() => {
        expect(readGroupedAttributes()).toStrictEqual(["sign-cancer"]);
      });
      fireEvent.click(findRow("Cancer"));

      await waitFor(() => {
        expect(readGroupedAttributes()).toStrictEqual([]);
      });
      await expectMenuOpen();
    });
  });

  describe("the Group facet beside the filter", () => {
    it("writes no filter rule when the grouping is narrowed to a value", async () => {
      await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

      const strip = await screen.findByTestId("group-strip");
      const before = readSearch()["filtering"];

      fireEvent.click(
        within(strip).getByRole("button", { name: "Event Subtype" }),
      );
      await screen.findByTestId("query-menu-tree");
      fireEvent.keyDown(getFieldRow("Sign"), { key: "ArrowRight" });
      fireEvent.click(await waitFor(() => findRow("Aries")));

      await waitFor(() => {
        expect(readSearch()["grouping"]).toBeDefined();
      });

      expect(readSearch()["filtering"]).toStrictEqual(before);
    });

    it("draws an event in none of the groups under Other", async () => {
      const group = encodeURIComponent(
        JSON.stringify({ levels: ["body-mercury"] }),
      );

      await renderCalendarRoute(
        `/?layout=table&${monthParameter("2026-03-01")}&grouping=${group}`,
      );

      await waitFor(() => {
        expect(document.body.textContent).toContain("Other");
      });
    });
  });

  describe("a link of levels", () => {
    it("draws the levels it names, sending each as written", async () => {
      await renderCalendarRoute(
        groupedLink("2026-03-04", {
          filters: ["sign/sign-aries", "element/element-fire"],
          levels: ["sign", "element"],
        }),
      );

      await expect(readGrouping()).resolves.toBe("GroupAriesFire");
      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.at(-1)?.grouping,
        ).toStrictEqual([["sign-aries"]]);
      });
    });
  });
});
