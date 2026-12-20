import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderRoute } from "@codebase/testing/react";

import {
  forgetCachedReads,
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
  isCalendarEventsTotalsCall,
  readCalendarEventsDays,
  readCalendarEventsOpenKeys,
  readServedApi,
  serveCalendarApi,
} from "../../testing/calendar/calendar-api/calendar-api";
import {
  createBusyEvents,
  DAG_FIXTURE_TAGS,
  FIXTURE_EVENTS,
  FIXTURE_TAGS,
} from "../../testing/calendar/calendar-fixture";
import {
  BUILDER_TEST,
  BUILDER_WAIT,
  findDayCell,
  findDisplayRow,
  findDisplaySymbol,
  findMonthEvent,
  findMonthEvents,
  findPickedDisplaySymbol,
  findToolbar,
  pickCalendarLayout,
  queryMonthEvent,
  queryMonthEvents,
} from "../../testing/calendar/calendar-page";
import {
  fieldRule,
  filterGroup,
  filterLink,
  tagRule,
} from "../../testing/event-filters";
import { createLevelsLink } from "../../testing/metrics/calendar-links";
import { readOpenLink, renderCalendarRoute } from "../../testing/render-route";
import { setViewportWidth } from "../../testing/viewport";
import { loadCalendar } from "../components/calendar-page/components/index-calendar/calendar-loader.utilities";
import { resetFollowing } from "../components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities";
import { getRouter } from "../router";

import { Route } from "./index";

import type * as CalendarLoader from "../components/calendar-page/components/index-calendar/calendar-loader.utilities";

// The loader's reads are counted through the spy, which still reads.
vi.mock(
  import("../components/calendar-page/components/index-calendar/calendar-loader.utilities"),
  async (importOriginal) => {
    const original = await importOriginal();

    return { ...original, loadCalendar: vi.fn(original.loadCalendar) };
  },
);

// The route helper builds its own router, so the one it built is kept for
// a test that navigates it.
vi.mock(import("../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

/**
 * A promise that waits until the test opens it.
 */
function createGate(): { open: () => void; wait: Promise<void> } {
  const held: { resolve?: () => void } = {};
  const wait = new Promise<void>((resolve) => {
    held.resolve = resolve;
  });

  return { open: () => held.resolve?.(), wait };
}

/**
 * The router the last render of a route was given.
 */
function getRenderedRouter(): ReturnType<typeof getRouter> {
  const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

  if (router === undefined) {
    throw new Error("No route has been rendered");
  }

  return router;
}

// Each click of the View menu re-renders the whole route, which a slow
// continuous integration runner needs well past the default time for: a
// loaded runner passed 15 seconds on the menus' test, so the limit is three
// times that.
vi.setConfig({ testTimeout: 45_000 });

/**
 * The box of the month's Mars Conjunct Venus pill that its right-click menu hangs on, which holds the pill.
 */
async function findPillTrigger(): Promise<HTMLElement> {
  const event = await waitFor(() => {
    const dayPill = queryMonthEvents(/^Mars Conjunct Venus/u).find(
      (pill) => pill.closest("[data-testid$=-bar]") === null,
    );

    if (dayPill === undefined) {
      throw new Error("No day pill matches Mars Conjunct Venus");
    }

    return dayPill;
  });

  return within(event.closest("li") ?? document.body).getByTestId(
    "event-query-trigger",
  );
}

// The year the levels link opens, when it opens one: its first level's id.
const YEAR = "/0:year_2026";
const ALL_EVENTS = `&filter=${encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
)}`;

/**
 * How many reads the mock API has answered or is answering, of every kind the loader sends.
 */
function countRequests(): number {
  return readServedApi().requests.calendarEventsBatches;
}

/**
 * The open-group filter key chains the grouped `calendarEvents` calls named (excluding `during_day` and preview calls).
 */
function readGroupOpenKeys(): string[][] {
  return readServedApi()
    .requests.calendarEvents.filter((call) => {
      const first = Array.isArray(call.grouping) ? call.grouping[0] : undefined;

      if (!Array.isArray(first) || first.length === 0) {
        return false;
      }

      if (first[0] === "during_day") {
        return false;
      }

      const openKeys = readCalendarEventsOpenKeys(call.filtering);

      return !(
        call.grouping?.length === 1 &&
        first.length === 1 &&
        first[0] !== undefined &&
        openKeys.includes(first[0])
      );
    })
    .map((call) => readCalendarEventsOpenKeys(call.filtering))
    .toSorted((left, right) => left.length - right.length);
}

/**
 * Waits for the load to land and the reads pending to answer, then pauses to catch a late read.
 */
async function settle(): Promise<void> {
  await waitFor(() => {
    expect(document.querySelector("section")?.getAttribute("aria-busy")).toBe(
      "false",
    );
  }, BUILDER_WAIT);
  await waitFor(() => {
    const { pending } = readServedApi();

    expect(pending.eventPages + pending.groupPages).toBe(0);
  }, BUILDER_WAIT);

  // The mocked API cannot say that no read is still to come, so this pause is there to catch a late one.
  await new Promise((resolve) => {
    setTimeout(resolve, 500);
  });
}

describe("index", () => {
  beforeEach(() => {
    resetFollowing();
  });

  it("renders its page", async () => {
    serveCalendarApi();

    await renderRoute(getRouter(), "/");

    await expect(
      screen.findByRole("heading", { level: 1 }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/");
  });

  it("shows the requested month as a grid under one toolbar row", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");

    const grid = await screen.findByRole("grid", { name: "March 2026" });
    const toolbar = screen.getByTestId("calendar-toolbar");

    expect(grid).toBeDefined();
    expect(
      within(toolbar).getByRole("button", { name: /Next/u }),
    ).toBeDefined();
    expect(
      within(toolbar).getByRole("group", { name: "Layout" }).textContent,
    ).toBe("LayoutMonth");
    expect(
      within(toolbar).getByRole("group", { name: "Display" }).textContent,
    ).toBe("DisplayGlyphs");
  });

  it("fills the window under the toolbar on a wide screen, the month included, so no blank band shows below", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");

    await screen.findByTestId("layout-calendar-month");

    const section = document.querySelector("section");

    expect(section?.className).toContain("h-dvh");
    expect(section?.className).not.toContain("min-h-dvh");
  });

  it("draws the month's week bars in the same paint as the grid, from the load, with no event page read after it", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);
    const api = readServedApi();

    // Checked without waiting, as a read of the bars' own would still be
    // pending now. Mercury Retrograde runs through March 1's and March 8's weeks whole.
    expect(
      screen.getAllByTestId("calendar-all-week-bar").length,
    ).toBeGreaterThan(0);

    const loads = api.requests.calendarEvents.length;

    await waitFor(() => {
      expect(document.querySelector("section")?.getAttribute("aria-busy")).toBe(
        "false",
      );
    }, BUILDER_WAIT);

    expect(api.requests.calendarEvents).toHaveLength(loads);
  });

  it("shows each event at its time in the observer's zone", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);

    const event = await findMonthEvent(/^Mars Conjunct Venus/u);

    expect(
      within(event).getByText(
        "Aspect / Simple / Major / Conjunct; Body / Mars; Body / Venus. Instant",
      ),
    ).toBeDefined();
    expect(event.closest("li")?.textContent).toContain("10:20");
  });

  it("tells a span apart from an instant by its derived duration", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);

    const [span] = await findMonthEvents(/^Mercury Retrograde/u);

    expect(span).toBeDefined();
    expect(
      within(span ?? document.body).getByText(
        "Body / Mercury; Planetary / Direction / Retrograde Period. 22 days, 12 hours, 44 minutes",
      ),
    ).toBeDefined();
  });

  it("moves to the next month and reads its events", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);

    const toolbar = await findToolbar();

    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));

    await expect(
      screen.findByRole("grid", { name: "April 2026" }),
    ).resolves.toBeDefined();
    await expect(findMonthEvent(/^Mars Square Saturn/u)).resolves.toBeDefined();
  });

  it("offers the covered dates for a month outside the data", async () => {
    await renderCalendarRoute(`/?layout.date=2025-01-01${ALL_EVENTS}`);

    await screen.findByRole("grid", { name: "January 2025" });

    // The month reads its groups, whose empty top level then explains the days.
    await expect(screen.findByText("Outside the data")).resolves.toBeDefined();
    expect(
      screen.getByText("Events run from Feb 26, 2026 to Jun 21, 2026."),
    ).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Go to Feb 26, 2026" }));

    await expect(
      screen.findByRole("grid", { name: "February 2026" }),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Outside the data")).toBeNull();
  });

  it("offers the last covered day for a month after the data", async () => {
    await renderCalendarRoute(`/?layout.date=2030-01-01${ALL_EVENTS}`);

    await screen.findByRole("grid", { name: "January 2030" });

    fireEvent.click(
      await screen.findByRole("button", { name: "Go to Jun 21, 2026" }),
    );

    await waitFor(() => {
      expect(queryMonthEvent(/^Sun Ingress Cancer/u)).not.toBeNull();
    }, BUILDER_WAIT);
  });

  it("says when a month inside the data holds no events", async () => {
    await renderCalendarRoute(`/?layout.date=2026-05-01${ALL_EVENTS}`);

    await screen.findByRole("grid", { name: "May 2026" });

    // The month reads its groups, whose empty top level then explains the days.
    await expect(
      screen.findByText("No events this month"),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Outside the data")).toBeNull();
  });

  it("shows a skeleton while the API answers", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01", {
      api: { hang: true },
      waitForLoad: false,
    });

    await expect(
      screen.findByRole("status", { name: "Loading events" }),
    ).resolves.toBeDefined();
  });

  it("shows an error that retries when the API fails", async () => {
    const api = serveCalendarApi();

    api.fail("The API answered 404");
    await renderCalendarRoute("/?layout.date=2026-03-01", { api });

    await expect(
      screen.findByText("The events could not be loaded"),
    ).resolves.toBeDefined();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    await expect(
      screen.findByRole("grid", { name: "March 2026" }),
    ).resolves.toBeDefined();
  });

  it("opens on today when the date in the link is not a date", async () => {
    await renderCalendarRoute("/?layout.date=2026-02-30");

    const today = new Date().toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });

    await expect(
      screen.findByRole("grid", { name: today }),
    ).resolves.toBeDefined();
  });

  it("says when the API holds no events at all", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01", {
      api: { events: [], tags: [] },
    });

    await screen.findByRole("grid", { name: "March 2026" });

    expect(screen.getByText("No events yet")).toBeDefined();
    expect(
      screen.queryAllByRole("button", { name: /Conjunct|Transit/u }),
    ).toHaveLength(0);
  });

  it("restores the filters a link holds", async () => {
    await renderCalendarRoute(
      filterLink(
        "2026-03-01",
        filterGroup("and", tagRule("body", "is_any_of", ["body_planet_venus"])),
      ),
    );

    await expect(
      findMonthEvent(/^Venus Ingress Aries/u),
    ).resolves.toBeDefined();
    await expect(
      findMonthEvent(/^Mars Conjunct Venus/u),
    ).resolves.toBeDefined();
    expect(queryMonthEvent(/^Sun Ingress Aries/u)).toBeNull();
    expect(queryMonthEvents(/^Mercury/u)).toHaveLength(0);
  });

  it("filters by a parent a tag sits under besides its first, which holds the tag's events", async () => {
    await renderCalendarRoute(
      filterLink(
        "2026-03-01",
        filterGroup(
          "and",
          tagRule("body", "is_any_of", ["body_planet_polarity_benefic"]),
        ),
      ),
      { api: { tags: DAG_FIXTURE_TAGS } },
    );

    await expect(
      findMonthEvent(/^Venus Ingress Aries/u),
    ).resolves.toBeDefined();
    await expect(
      findMonthEvent(/^Mars Conjunct Venus/u),
    ).resolves.toBeDefined();
    expect(queryMonthEvent(/^Sun Ingress Aries/u)).toBeNull();
  });

  it.each([
    ["before", { eventPagesDelay: 300 }],
    ["after", { groupPagesDelay: 300 }],
  ] as const)(
    "keeps the filters when moving to another month, the group read answered %s the loader's other reads",
    async (_when, api) => {
      await renderCalendarRoute(
        filterLink(
          "2026-03-01",
          filterGroup(
            "and",
            tagRule("body", "is_any_of", ["body_planet_mercury"]),
          ),
        ),
        { api },
      );

      const toolbar = await findToolbar();

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));

      await screen.findByRole("grid", { name: "April 2026" });

      await expect(
        screen.findByText("No events match the filters"),
      ).resolves.toBeDefined();
      expect(queryMonthEvent(/^Mars Square Saturn/u)).toBeNull();
    },
  );

  it("does not blame the filters for a month with no events at all", async () => {
    await renderCalendarRoute(
      filterLink(
        "2026-05-01",
        filterGroup("and", tagRule("body", "is_any_of", ["body_planet_venus"])),
      ),
    );

    await expect(
      screen.findByText("No events this month"),
    ).resolves.toBeDefined();
    expect(screen.queryByText("No events match the filters")).toBeNull();
  });

  it("restores nested groups and negated rules from a link", async () => {
    await renderCalendarRoute(
      filterLink(
        "2026-03-01",
        filterGroup(
          "and",
          filterGroup(
            "or",
            tagRule("body", "is_any_of", ["body_luminary_sun"]),
            tagRule("body", "is_any_of", ["body_planet_venus"]),
          ),
          {
            ...tagRule("aspect", "is_any_of", ["aspect_simple"]),
            negated: true,
          },
        ),
      ),
    );

    await expect(
      findMonthEvent(/^Venus Ingress Aries/u),
    ).resolves.toBeDefined();
    expect(queryMonthEvent(/^Mars Conjunct Venus/u)).toBeNull();
  });

  it("ignores a filter in the link that does not parse", async () => {
    await renderCalendarRoute(
      filterLink("2026-03-01", { combinator: "xor", type: "group" }),
    );

    await expect(findMonthEvent(/^Sun Ingress Aries/u)).resolves.toBeDefined();
  });

  it("ignores the rules that are not finished", async () => {
    await renderCalendarRoute(
      filterLink(
        "2026-03-01",
        filterGroup("and", tagRule("body", "is_any_of", [])),
      ),
    );

    await expect(findMonthEvent(/^Sun Ingress Aries/u)).resolves.toBeDefined();
    expect(screen.queryByText("No events match the filters")).toBeNull();
  });

  it("opens the Filter list over the calendar, with attributes to search", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);

    fireEvent.click(
      within(await findToolbar()).getByRole("button", {
        name: /^Filter(,|$)/u,
      }),
    );

    await expect(
      screen.findByPlaceholderText("Filter by..."),
    ).resolves.toBeDefined();
    await expect(
      screen.findByRole("checkbox", { name: "Body" }),
    ).resolves.toBeDefined();
  });

  it(
    "filters the calendar by a value ticked in the Filter list",
    BUILDER_TEST,
    async () => {
      await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);
      fireEvent.click(
        within(await findToolbar()).getByRole("button", {
          name: /^Filter(,|$)/u,
        }),
      );
      const box = await screen.findByRole(
        "checkbox",
        { name: "Body" },
        BUILDER_WAIT,
      );

      expect(box).toBeDefined();

      fireEvent.click(
        await screen.findByRole("button", { name: "Expand Body" }),
      );
      fireEvent.click(
        await screen.findByRole(
          "treeitem",
          { name: /^Mercury/u },
          BUILDER_WAIT,
        ),
      );

      // The month's groups are read under the new filter before any is opened, since opening one writes the link and would race the filter's own write.
      await waitFor(() => {
        expect(
          screen.queryAllByRole("button", { name: /^Body, / }).length,
        ).toBeGreaterThan(0);
        // Mercury has no aspect, which the unfiltered month's groups held.
        expect(
          screen.queryAllByRole("button", { name: /^Aspect, / }),
        ).toHaveLength(0);
      }, BUILDER_WAIT);

      // Both at once, so the skeleton a slow reload shows cannot pass for it.
      await waitFor(() => {
        expect(queryMonthEvents(/^Mercury Retrograde/u)).not.toHaveLength(0);
        expect(queryMonthEvent(/^Sun Ingress Aries/u)).toBeNull();
      }, BUILDER_WAIT);
    },
  );

  it(
    "shows the active filters as pills beside a count",
    BUILDER_TEST,
    async () => {
      await renderCalendarRoute(
        filterLink(
          "2026-03-01",
          filterGroup(
            "and",
            tagRule("body", "is_any_of", ["body_planet_venus"]),
            tagRule("sign", "is_any_of", ["sign_zodiac_aries"]),
            tagRule("aspect", "is_any_of", []),
          ),
        ),
      );

      const pills = await screen.findByTestId("filter-strip", {}, BUILDER_WAIT);

      await within(pills).findByText("Body", {}, BUILDER_WAIT);

      expect(within(pills).getAllByText(/^(Body|Sign|Aspect)$/u)).toHaveLength(
        3,
      );

      fireEvent.click(
        within(pills).getByRole("button", { name: "Sign options" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Remove" }, BUILDER_WAIT),
      );

      // The month's groups are read under the looser filter before any is opened, since opening one writes the link and would race the filter's own write.
      await expect(
        screen.findAllByRole("button", { name: /^Aspect, / }, BUILDER_WAIT),
      ).resolves.not.toHaveLength(0);

      // Read afresh, since a slow reload may have drawn a new toolbar.
      await waitFor(() => {
        expect(
          queryMonthEvent(/^Mars Conjunct Venus/u) ?? undefined,
        ).toBeDefined();
        expect(within(pills).queryByText("Sign")).toBeNull();
      }, BUILDER_WAIT);
    },
  );

  it("draws the pills beside the count on a phone", async () => {
    setViewportWidth(375);
    await renderCalendarRoute(
      filterLink(
        "2026-03-01",
        filterGroup("and", tagRule("body", "is_any_of", ["body_planet_venus"])),
      ),
    );

    const pills = await screen.findByTestId("filter-strip", {}, BUILDER_WAIT);

    await expect(
      within(pills).findByText("Body", {}, BUILDER_WAIT),
    ).resolves.toBeDefined();
    expect(within(pills).getByRole("button", { name: "Filter" })).toBeDefined();
  });

  it("turns the colors off and on again from the Display menu", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");
    await screen.findByRole("grid", { name: "March 2026" });

    // The switch starts on; each click turns it the other way.
    const steps = [
      ["Colors", false],
      ["Colors", true],
    ] as const;

    for (const [label, isSelected] of steps) {
      fireEvent.click(await findDisplayRow(label));

      // The link now says so, and the list reads back what it holds.
      await waitFor(() => {
        expect(
          screen
            .getByRole("treeitem", { name: new RegExp(`^${label}`, "u") })
            .getAttribute("aria-selected"),
        ).toBe(String(isSelected));
      });
    }
  });

  it("switches the symbols to emojis and back from the Display menu", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");
    await screen.findByRole("heading", { level: 1 });

    for (const name of ["Emojis", "Glyphs"]) {
      fireEvent.click(await findDisplaySymbol(name));

      // The link now holds the pick, and the button group reads it back.
      const picked = await findPickedDisplaySymbol(name);

      expect(picked.getAttribute("aria-pressed")).toBe("true");
    }
  });

  it("searches the events' text from a link", async () => {
    await renderCalendarRoute(
      filterLink(
        "2026-03-01",
        filterGroup("and", fieldRule("text", "contains", "ingress")),
      ),
    );

    await expect(findMonthEvent(/^Sun Ingress Aries/u)).resolves.toBeDefined();
    expect(queryMonthEvent(/^Mars Conjunct Venus/u)).toBeNull();
  });

  it("draws the group strip from the link at once, not from the reload still running", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-04${ALL_EVENTS}`);
    const router = getRenderedRouter();

    await screen.findByRole("button", { name: "Open the week of 2026-03-12" });

    // While the loader runs, its grouping is still the default's, which the strip would name by its internal id.
    let sawInternalId = false;
    const observer = new MutationObserver(() => {
      sawInternalId ||= document.body.textContent.includes("tag:*");
    });

    observer.observe(document.body, {
      characterData: true,
      childList: true,
      subtree: true,
    });
    await router.navigate({
      search: (previous) => ({
        ...previous,
        group: [{ field: "tag:sign" }],
      }),
      to: "/",
    });

    await waitFor(() => {
      expect(
        within(screen.getByTestId("group-strip")).getByText("Sign"),
      ).toBeDefined();
    }, BUILDER_WAIT);
    observer.disconnect();

    expect(sawInternalId).toBe(false);
  });

  it("names the start's and the end's period as the link holds them, a bare id being the start's", async () => {
    const group = encodeURIComponent(
      JSON.stringify([{ field: "month" }, { field: "end-month" }]),
    );

    await renderCalendarRoute(
      `/?layout.date=2026-03-04&layout=table&group=${group}`,
    );

    const strip = await screen.findByTestId("group-strip", {}, BUILDER_WAIT);

    await within(strip).findByText("Start / Month", {}, BUILDER_WAIT);

    expect(within(strip).getByText("End / Month")).toBeDefined();
  });

  it("keeps the layout a first load names once the page has settled", async () => {
    await renderCalendarRoute("/?layout=table");
    const router = getRenderedRouter();

    await screen.findByTestId("group-strip", {}, BUILDER_WAIT);
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });

    expect(router.state.location.search).toMatchObject({ layout: "table" });
  });

  it("opens the week from a month's day and the day from the week's heading, keeping the rest of the link", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-04&layout.symbols=emojis");
    const router = getRenderedRouter();

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Open the week of 2026-03-12",
      }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        layout: "week",
        "layout.date": "2026-03-12",
        "layout.symbols": "emojis",
      });
    });

    fireEvent.click(
      await screen.findByRole("button", { name: "Open 2026-03-12" }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        layout: "day",
        "layout.date": "2026-03-12",
        "layout.symbols": "emojis",
      });
    });
  });

  it("opens a day's level from its right-click menu, keeping the rest of the link", async () => {
    await renderCalendarRoute(
      "/?layout.date=2026-03-04&layout.symbols=emojis&layout.ad=c",
    );
    const router = getRenderedRouter();

    fireEvent.contextMenu(
      await screen.findByRole("button", {
        name: "Open the week of 2026-03-12",
      }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Open day" }));

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        layout: "day",
        "layout.date": "2026-03-12",
        "layout.symbols": "emojis",
      });
    });

    // The all-day state belongs to the layout it was set in, so the day opens in Name.
    expect(router.state.location.search).not.toHaveProperty("layout.ad");

    fireEvent.contextMenu(
      await screen.findByRole("button", { name: "Open 2026-03-12" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Open month" }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        layout: "month",
        "layout.date": "2026-03-12",
      });
    });
  });

  it("filters and sorts by an event's tags from its right-click menu in the month, which lists no timing to group by", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01${ALL_EVENTS}`);
    const router = getRenderedRouter();

    fireEvent.contextMenu(await findPillTrigger());
    fireEvent.click(await screen.findByRole("menuitem", { name: "Filter by" }));
    const readsBeforeFilter = readServedApi().requests.calendarEvents.filter(
      isCalendarEventsEventPageCall,
    ).length;

    fireEvent.click(await screen.findByRole("treeitem", { name: /^Mars/u }));

    await waitFor(() => {
      expect(JSON.stringify(router.state.location.search.filter)).toContain(
        "body_planet_mars",
      );
    });
    // The filtered reads are new queries, so they reach the API only once the reload runs.
    await waitFor(() => {
      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsEventPageCall,
        ).length,
      ).toBeGreaterThan(readsBeforeFilter);
    }, BUILDER_WAIT);
    await waitFor(() => {
      expect(document.querySelector("section")?.getAttribute("aria-busy")).toBe(
        "false",
      );
    }, BUILDER_WAIT);

    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });
    fireEvent.contextMenu(await findPillTrigger());
    fireEvent.click(await screen.findByRole("menuitem", { name: "Sort by" }));
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: /^Duration/u }),
    );

    await waitFor(() => {
      expect(router.state.location.search.sort).toStrictEqual([
        { direction: "asc", key: "order" },
        { direction: "asc", key: "duration" },
      ]);
    });

    fireEvent.contextMenu(await findPillTrigger());
    fireEvent.click(await screen.findByRole("menuitem", { name: "Group by" }));
    await screen.findByRole("treeitem", { name: /^Mars/u });

    expect(screen.queryByText(/Start · Month/u)).toBeNull();
  });

  it("drops a tag the Sort menu leaves out from the link, in place", async () => {
    const sort = [
      {
        direction: "asc",
        key: "tag",
        tag: "aspect_harmonic_harmonic-4_square",
      },
    ];

    await renderCalendarRoute(
      `/?layout.date=2026-03-01&sort=${encodeURIComponent(JSON.stringify(sort))}`,
      {
        api: {
          tags: FIXTURE_TAGS.map((tag) =>
            tag.id === "aspect_harmonic_harmonic-4_square"
              ? { ...tag, hiddenFrom: ["sort"] }
              : tag,
          ),
        },
      },
    );
    const router = getRenderedRouter();

    await waitFor(() => {
      expect(router.state.location.search).not.toHaveProperty("sort");
    });
  });

  it("drops a tag column the Select menu leaves out from the link, in place", async () => {
    const columns = encodeURIComponent(JSON.stringify(["name", "tag:body"]));

    await renderCalendarRoute(
      `/?layout=table&layout.colors=false&layout.date=2026-03-01&select.columns=${columns}${ALL_EVENTS}`,
      {
        api: {
          tags: FIXTURE_TAGS.map((tag) =>
            tag.id === "body" ? { ...tag, hiddenFrom: ["select"] } : tag,
          ),
        },
      },
    );
    const router = getRenderedRouter();

    await waitFor(() => {
      expect(router.state.location.search["select.columns"]).toStrictEqual([
        "name",
      ]);
    });
  });

  it("renders cleanly when a link carries absent tags in group, filter, sort, or select", async () => {
    const staleGroup = encodeURIComponent(
      JSON.stringify([
        {
          field: "tag:sign",
          tags: ["sign_zodiac_aries", "sign_zodiac_taurus"],
        },
        {
          field: "tag:body",
          tags: ["body_luminary_sun", "body_point_south-lunar-node"],
        },
      ]),
    );
    const staleSort = encodeURIComponent(
      JSON.stringify([
        { direction: "asc", key: "tag", tag: "tag:sign" },
        { direction: "asc", key: "tag", tag: "tag:removed_root" },
      ]),
    );
    const staleFilter = filterLink(
      "2026-03-01",
      filterGroup(
        "and",
        tagRule("sign", "is_any_of", ["sign_transit_full"]),
        tagRule("temporality", "is_none_of", [
          "temporality_perfective_boundary",
        ]),
      ),
    );
    const staleColumns = encodeURIComponent(
      JSON.stringify(["name", "tag:body", "tag:removed_root"]),
    );

    await renderCalendarRoute(
      `${staleFilter}&layout=table&layout.colors=false&group=${staleGroup}&sort=${staleSort}&select.columns=${staleColumns}`,
    );

    await screen.findAllByText("Aries", {}, BUILDER_WAIT);
    expect(screen.queryByTestId("layout-error")).toBeNull();
  });

  it("renders LayoutError when a link names a flag-blocked tag in group", async () => {
    const blockedGroup = encodeURIComponent(
      JSON.stringify([{ field: "tag:body", tags: ["body_planet_mars"] }]),
    );

    await renderCalendarRoute(
      `/?layout=table&layout.date=2026-03-01&group=${blockedGroup}`,
      {
        api: {
          tags: FIXTURE_TAGS.map((tag) =>
            tag.id === "body_planet_mars"
              ? { ...tag, hiddenFrom: ["group"] }
              : tag,
          ),
        },
      },
    );

    const groupError = await screen.findByTestId(
      "layout-error",
      {},
      BUILDER_WAIT,
    );

    expect(groupError.textContent).toContain("The events could not be loaded");
    expect(groupError.textContent).toContain("isGroupable");
  });

  it("renders LayoutError when a link names a flag-blocked tag in filter", async () => {
    const blockedFilter = filterLink(
      "2026-03-01",
      filterGroup("and", tagRule("body", "is_any_of", ["body_planet_venus"])),
    );

    await renderCalendarRoute(`${blockedFilter}&layout=table`, {
      api: {
        tags: FIXTURE_TAGS.map((tag) =>
          tag.id === "body_planet_venus"
            ? { ...tag, hiddenFrom: ["filter", "group"] }
            : tag,
        ),
      },
    });

    const filterError = await screen.findByTestId(
      "layout-error",
      {},
      BUILDER_WAIT,
    );

    expect(filterError.textContent).toContain("The events could not be loaded");
    expect(filterError.textContent).toContain("isFilterable");
  });

  it("keeps the all-day state in the link, and never loads again for it", async () => {
    await renderCalendarRoute(
      `/?layout=week&layout.date=2026-03-04${ALL_EVENTS}`,
    );
    const router = getRenderedRouter();
    const api = readServedApi();

    fireEvent.click(
      await screen.findByRole("button", { name: /^W\d+: Name/u }),
    );
    await screen.findByRole("button", { name: /^W\d+: Card/u });

    expect(router.state.location.search).toMatchObject({ "layout.ad": "e" });
    expect(
      api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
    ).toHaveLength(1);
  });

  describe("what the layout reads decides a reload", () => {
    it("draws the symbols and the colors turned on or off on the month at once, and sends no request", async () => {
      await renderCalendarRoute("/?layout=month&layout.date=2026-03-01");
      const router = getRenderedRouter();

      await screen.findByRole("grid", { name: "March 2026" });
      await settle();

      const sent = countRequests();
      const loads = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(await findDisplayRow("Colors"));
      await waitFor(() => {
        expect(router.state.location.search).toMatchObject({
          "layout.colors": false,
        });
      });
      fireEvent.click(await findDisplaySymbol("Emojis"));
      await findPickedDisplaySymbol("Emojis");
      await waitFor(() => {
        expect(
          screen
            .getByRole("treeitem", { name: /^Colors/u })
            .getAttribute("aria-selected"),
        ).toBe("false");
      });
      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });

      expect(screen.getByRole("grid", { name: "March 2026" })).toBeDefined();
      expect(countRequests()).toBe(sent);
      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(loads);
    });

    it("reloads when the colors are picked on the table, which selects the tags they read", async () => {
      await renderCalendarRoute("/?layout=table&layout.date=2026-03-01");
      await settle();

      const loads = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(await findDisplayRow("Colors"));

      await waitFor(() => {
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(loads + 1);
      }, BUILDER_WAIT);
    });

    it("reads a comparison set on the month once Charts is opened", async () => {
      await renderCalendarRoute(
        "/?layout=month&layout.date=2026-03-01&layout.compare=true",
      );
      await screen.findByRole("grid", { name: "March 2026" });
      await settle();

      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsTotalsCall,
        ),
      ).toHaveLength(0);

      await pickCalendarLayout("Charts");

      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.filter(
            isCalendarEventsTotalsCall,
          ).length,
        ).toBeGreaterThan(0);
      }, BUILDER_WAIT);

      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsTotalsCall)
          .map((call) => readCalendarEventsDays(call.filtering)),
      ).toStrictEqual([
        ["2026-03-01", "2026-03-31"],
        ["2026-01-29", "2026-02-28"],
      ]);
    });
  });

  describe("a link that arrives while a load runs", () => {
    it("ends on the second month's own load after two steps in one load", async () => {
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          api: { eventPagesDelay: 400 },
        },
      );
      const toolbar = await findToolbar();
      const first = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      // Read afresh, as the toolbar may be drawn anew once the link moves.
      await screen.findByRole("grid", { name: "April 2026" });
      fireEvent.click(
        within(screen.getByTestId("calendar-toolbar")).getByRole("button", {
          name: /Next/u,
        }),
      );

      await screen.findByRole("grid", { name: "May 2026" }, BUILDER_WAIT);

      // May holds no events, which only May's own load can say.
      await expect(
        screen.findByText("No events this month", {}, BUILDER_WAIT),
      ).resolves.toBeDefined();
      expect(queryMonthEvent(/^Mars Square Saturn/u)).toBeNull();
      // One load for each of the two links, at most.
      expect(
        vi.mocked(loadCalendar).mock.calls.length - first,
      ).toBeLessThanOrEqual(2);
    });

    it("ends on the middle month's own data after next, next and previous in one load", async () => {
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          api: { eventPagesDelay: 400 },
        },
      );
      const toolbar = await findToolbar();
      const first = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      await screen.findByRole("grid", { name: "April 2026" });
      fireEvent.click(
        within(screen.getByTestId("calendar-toolbar")).getByRole("button", {
          name: /Next/u,
        }),
      );
      await screen.findByRole("grid", { name: "May 2026" });
      fireEvent.click(
        within(screen.getByTestId("calendar-toolbar")).getByRole("button", {
          name: /Previous/u,
        }),
      );
      await screen.findByRole("grid", { name: "April 2026" });

      // April's own data, which March's and May's lack.
      await expect(
        findMonthEvent(/^Mars Square Saturn/u),
      ).resolves.toBeDefined();
      expect(queryMonthEvent(/^Mars Conjunct Venus/u)).toBeNull();
      expect(
        vi.mocked(loadCalendar).mock.calls.length - first,
      ).toBeLessThanOrEqual(2);
    });

    it("asks for no further page of the week left behind when two weeks are stepped through in one load, and ends on the last week's data", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-05${ALL_EVENTS}`,
        {
          api: {
            eventPagesDelay: 300,
            events: [
              ...FIXTURE_EVENTS,
              ...createBusyEvents("2026-03-12T14:00:00.000Z", 1100),
            ],
          },
        },
      );
      const toolbar = await findToolbar();

      // The next week holds the busy events, three pages of them; its first is on its way when the link moves on.
      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.filter(
            isCalendarEventsEventPageCall,
          ),
        ).toHaveLength(2);
      }, BUILDER_WAIT);
      fireEvent.click(
        within(screen.getByTestId("calendar-toolbar")).getByRole("button", {
          name: /Next/u,
        }),
      );

      await waitFor(() => {
        expect(
          [
            ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
          ].some((drawn) => drawn.textContent.includes("Body")),
        ).toBe(true);
      }, BUILDER_WAIT);
      await settle();

      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsEventPageCall)
          .filter((request) => (request.pagination?.page ?? 1) > 1),
      ).toHaveLength(0);
      // The busy events, with no tag, are the left week's alone.
      expect(
        [
          ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
        ].some((drawn) => drawn.textContent.includes("Other")),
      ).toBe(false);
    });

    it("keeps the data of a load a change to the sky link arrives during, and sends no second load", async () => {
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          api: { eventPagesDelay: 400 },
        },
      );
      const router = getRenderedRouter();
      const toolbar = await findToolbar();
      const first = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      await screen.findByRole("grid", { name: "April 2026" });
      await router.navigate({
        search: (previous) => ({ ...previous, "skyfield.lat": 51.5 }),
        to: "/",
      });

      await expect(
        findMonthEvent(/^Mars Square Saturn/u),
      ).resolves.toBeDefined();

      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });

      expect(vi.mocked(loadCalendar).mock.calls.length - first).toBe(1);
      expect(router.state.location.search).toMatchObject({
        "layout.date": "2026-04-01",
        "skyfield.lat": 51.5,
      });
    });

    it("keeps the data of a load a group opens during, and sends no second load", async () => {
      await renderCalendarRoute(createLevelsLink("table"), {
        api: { groupPagesDelay: 300 },
      });
      const router = getRenderedRouter();
      await screen.findAllByRole("button", { name: /2026/u }, BUILDER_WAIT);
      const first = vi.mocked(loadCalendar).mock.calls.length;

      await router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-03-02" }),
        to: "/",
      });
      await router.navigate({
        search: (previous) => ({ ...previous, open: ["/0:2026"] }),
        to: "/",
      });

      await waitFor(() => {
        expect(
          document.querySelector("section")?.getAttribute("aria-busy"),
        ).toBe("false");
      }, BUILDER_WAIT);
      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });

      expect(vi.mocked(loadCalendar).mock.calls.length - first).toBe(1);
      expect(router.state.location.search).toMatchObject({
        open: ["/0:2026"],
      });
    });

    it("leaves the first link's data on screen when the link changes during the first load, until the next reload reads it", async () => {
      const original = await vi.importActual<typeof CalendarLoader>(
        "../components/calendar-page/components/index-calendar/calendar-loader.utilities",
      );
      const gate = createGate();

      // The first load waits for the test, and nothing else navigates, so nothing reloads it.
      vi.mocked(loadCalendar).mockImplementationOnce(async (search, signal) => {
        await gate.wait;

        return original.loadCalendar(search, signal);
      });
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          waitForLoad: false,
        },
      );
      const router = getRenderedRouter();

      await screen.findByRole("status", {}, BUILDER_WAIT);
      void router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-04-01" }),
        to: "/",
      });
      await waitFor(() => {
        expect(router.state.location.search).toMatchObject({
          "layout.date": "2026-04-01",
        });
      });
      gate.open();
      await settle();

      // The router asks `shouldReload` only of a match that has loaded, so April was joined unseen.
      expect(
        router.state.matches.at(-1)?.loaderData?.anchor.toISOString(),
      ).toContain("2026-03");
      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(1);

      await router.invalidate();
      await waitFor(() => {
        expect(
          router.state.matches.at(-1)?.loaderData?.anchor.toISOString(),
        ).toContain("2026-04");
      }, BUILDER_WAIT);

      expect(
        vi
          .mocked(loadCalendar)
          .mock.calls.map(([search]) => search["layout.date"]),
      ).toStrictEqual(["2026-03-01", "2026-04-01"]);
    });

    it("shows the first link's own data on stepping back to it after its dropped load ends last", async () => {
      const original = await vi.importActual<typeof CalendarLoader>(
        "../components/calendar-page/components/index-calendar/calendar-loader.utilities",
      );
      const gate = createGate();

      // The first load waits, so it ends after the second link's own load.
      vi.mocked(loadCalendar).mockImplementationOnce(async (search) => {
        await gate.wait;

        return original.loadCalendar(search);
      });
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          waitForLoad: false,
        },
      );
      const router = getRenderedRouter();

      await screen.findByRole("status", {}, BUILDER_WAIT);
      void router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-04-01" }),
        to: "/",
      });
      // The router starts no new load for the link, which joins the first; a reload does, and drops the first.
      await waitFor(() => {
        expect(router.state.location.search).toMatchObject({
          "layout.date": "2026-04-01",
        });
      });
      void router.invalidate();
      await screen.findByRole("grid", { name: "April 2026" }, BUILDER_WAIT);

      await expect(
        findMonthEvent(/^Mars Square Saturn/u),
      ).resolves.toBeDefined();

      gate.open();
      await new Promise((resolve) => {
        setTimeout(resolve, 300);
      });
      await router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-03-01" }),
        to: "/",
      });

      await screen.findByRole("grid", { name: "March 2026" }, BUILDER_WAIT);
      // March is read again, as the page holds April's data, not March's.
      await waitFor(() => {
        expect(
          vi
            .mocked(loadCalendar)
            .mock.calls.map(([search]) => search["layout.date"])
            .at(-1),
        ).toBe("2026-03-01");
      }, BUILDER_WAIT);

      await expect(
        findMonthEvent(/^Mars Conjunct Venus/u),
      ).resolves.toBeDefined();
      expect(queryMonthEvent(/^Mars Square Saturn/u)).toBeNull();
    });

    it("draws the Charts after the Table is picked and then the Charts, during the Table's load", async () => {
      await renderCalendarRoute(createLevelsLink("charts"), {
        api: { groupPagesDelay: 300 },
      });
      await screen.findAllByRole("button", { name: "2026: 4" }, BUILDER_WAIT);

      await pickCalendarLayout("Table");
      await pickCalendarLayout("Charts");

      await expect(
        screen.findAllByRole("button", { name: "2026: 4" }, BUILDER_WAIT),
      ).resolves.not.toHaveLength(0);

      await waitFor(() => {
        expect(
          screen.queryByRole("status", { name: /Loading charts/u }),
        ).toBeNull();
      }, BUILDER_WAIT);
    });

    it("sends exactly one load for an ordinary navigation", async () => {
      await renderCalendarRoute("/?layout=month&layout.date=2026-03-01");
      const toolbar = await findToolbar();
      const first = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      await screen.findByRole("grid", { name: "April 2026" });
      await waitFor(() => {
        expect(
          document.querySelector("section")?.getAttribute("aria-busy"),
        ).toBe("false");
      }, BUILDER_WAIT);
      await new Promise((resolve) => {
        setTimeout(resolve, 300);
      });

      expect(vi.mocked(loadCalendar).mock.calls.length - first).toBe(1);
    });

    it("sends no more loads after a failed one until Retry", async () => {
      await renderCalendarRoute(createLevelsLink("table"), {
        api: { groupPagesError: "The groups are down" },
      });
      await screen.findByText("The events could not be loaded");
      const failed = vi.mocked(loadCalendar).mock.calls.length;

      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });

      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(failed);

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      await waitFor(() => {
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(failed + 1);
      });
      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });

      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(failed + 1);
    });

    it("reloads when the width changes the layout a link with no layout opens on", async () => {
      await renderCalendarRoute("/?layout.date=2026-03-01");
      await screen.findByRole("grid", { name: "March 2026" });
      const first = vi.mocked(loadCalendar).mock.calls.length;

      setViewportWidth(375);

      await waitFor(() => {
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(first + 1);
      }, BUILDER_WAIT);

      expect(screen.queryByRole("grid", { name: "March 2026" })).toBeNull();
    });

    it("does not reload for a width change when the link names its layout", async () => {
      await renderCalendarRoute("/?layout=month&layout.date=2026-03-01");
      await screen.findByRole("grid", { name: "March 2026" });
      const first = vi.mocked(loadCalendar).mock.calls.length;

      setViewportWidth(375);
      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });

      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(first);
    });
  });

  describe("sky link parameters", () => {
    it("keeps them through the calendar's own navigation", async () => {
      await renderCalendarRoute("/?layout.date=2026-03-01&skyfield.lat=51.5");
      const router = getRenderedRouter();
      const toolbar = await findToolbar();

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));

      await screen.findByRole("grid", { name: "April 2026" });

      expect(router.state.location.search).toMatchObject({
        "layout.date": "2026-04-01",
        "skyfield.lat": 51.5,
      });
    });

    it("does not run the loader again for a change to them alone", async () => {
      await renderCalendarRoute("/?layout.date=2026-03-01");
      const api = readServedApi();
      const router = getRenderedRouter();

      await screen.findByRole("grid", { name: "March 2026" });

      // The loader caches its reads, so they are forgotten for the requests
      // to show whether the loader ran again.
      forgetCachedReads();
      const loads = api.requests.calendarEvents.length;

      await router.navigate({
        search: (previous) => ({ ...previous, "skyfield.lat": 51.5 }),
        to: "/",
      });

      expect(api.requests.calendarEvents).toHaveLength(loads);
      expect(router.state.location.search).toMatchObject({
        "skyfield.lat": 51.5,
      });
    });

    it("still runs the loader for a change to the calendar", async () => {
      await renderCalendarRoute("/?layout.date=2026-03-01&skyfield.lat=51.5");
      const api = readServedApi();
      const router = getRenderedRouter();

      await screen.findByRole("grid", { name: "March 2026" });
      await waitFor(() => {
        expect(api.requests.calendarEventsBatches).toBeGreaterThan(0);
      });

      forgetCachedReads();
      const loads = api.requests.calendarEventsBatches;

      await router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-04-01" }),
        to: "/",
      });

      await waitFor(() => {
        expect(api.requests.calendarEventsBatches).toBeGreaterThan(loads);
      });
    });
  });

  describe("loading every page", () => {
    it("reads a week's pages in order and draws the events of all of them", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-12${ALL_EVENTS}`,
        {
          api: {
            events: [
              ...FIXTURE_EVENTS,
              ...createBusyEvents("2026-03-12T14:00:00.000Z", 1100),
            ],
          },
        },
      );

      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.filter(
            isCalendarEventsEventPageCall,
          ),
        ).toHaveLength(3);
      }, BUILDER_WAIT);

      // The week draws what the pages brought in, the busy events with no tag as a group of their own, not only asks for them.
      await waitFor(() => {
        expect(
          [
            ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
          ].some((drawn) => drawn.textContent.includes("Other")),
        ).toBe(true);
      }, BUILDER_WAIT);

      const pages = readServedApi().requests.calendarEvents.filter(
        isCalendarEventsEventPageCall,
      );

      expect(pages.map((request) => request.pagination?.page)).toStrictEqual([
        1, 2, 3,
      ]);
    });

    it("draws the week with the events of every page, and reads no page once it has settled", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-12${ALL_EVENTS}`,
        {
          api: {
            delay: 100,
            events: [
              ...FIXTURE_EVENTS,
              ...createBusyEvents("2026-03-12T14:00:00.000Z", 1100),
            ],
          },
        },
      );

      await waitFor(() => {
        expect(
          [
            ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
          ].some((drawn) => drawn.textContent.includes("Other")),
        ).toBe(true);
      }, BUILDER_WAIT);

      const loads = readServedApi().requests.calendarEvents.filter(
        isCalendarEventsEventPageCall,
      ).length;

      expect(loads).toBe(3);

      await waitFor(() => {
        expect(
          document.querySelector("section")?.getAttribute("aria-busy"),
        ).toBe("false");
      }, BUILDER_WAIT);

      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsEventPageCall,
        ),
      ).toHaveLength(loads);
    });
  });

  describe("groups the loader read", () => {
    const columns = encodeURIComponent(JSON.stringify(["name", "duration"]));

    // The month and the timeline group by tags, as the calendar does, so their link names two levels of tags.
    const tags = encodeURIComponent(
      JSON.stringify([{ field: "tag:aspect" }, { field: "tag:body" }]),
    );
    const SIMPLE = "/0:aspect_simple";
    const openSimple = `&open=${encodeURIComponent(JSON.stringify([SIMPLE]))}`;

    it.each([
      [
        "month",
        `/?layout=month&layout.date=2026-03-04&group=${tags}${openSimple}`,
        SIMPLE,
        /^Mars/u,
      ],
      [
        "timeline",
        `/?layout=timeline&layout.date=2026-03-04&group=${tags}${openSimple}`,
        SIMPLE,
        /^Mars/u,
      ],
      [
        "table",
        createLevelsLink("table", {
          extra: `&select.columns=${columns}`,
          open: [YEAR],
        }),
        YEAR,
        /March/u,
      ],
      [
        "charts",
        createLevelsLink("charts", {
          extra: `&select.metrics=${encodeURIComponent('["events"]')}`,
          open: [YEAR],
        }),
        YEAR,
        /March/u,
      ],
      [
        "totals",
        createLevelsLink("totals", {
          extra: `&select.metrics=${encodeURIComponent('["events"]')}`,
          open: [YEAR],
        }),
        YEAR,
        /March/u,
      ],
    ] as const)(
      "draws the open groups of a %s link, and their children, from the loader's tree, and sends no request after the load",
      async (_layout, link, opened, child) => {
        await renderCalendarRoute(link);
        await waitFor(() => {
          expect([
            ...screen.queryAllByRole("button", { name: child }),
            ...screen.queryAllByText(child),
          ]).not.toHaveLength(0);
        }, BUILDER_WAIT);
        await settle();

        // One batched request for the top level and the open group, the loader's: the layout's own would add more.
        const openKey = opened.split(":").at(-1) ?? "";

        expect(readGroupOpenKeys()).toStrictEqual([[], [openKey]]);
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(1);
        expect(readOpenLink()).toStrictEqual([opened]);
      },
      BUILDER_TEST.timeout,
    );

    it.each(["charts", "totals"] as const)(
      "sends the %s no group request but the loader's own for the Compare toggle and for another metric, one load each",
      async (layout) => {
        await renderCalendarRoute(
          createLevelsLink(layout, {
            // A date grouping rules the comparison out, so the levels are tags.
            group: [{ field: "tag:aspect" }, { field: "tag:body" }],
            metrics: ["events", "unique-names"],
            open: [SIMPLE],
          }),
        );
        await settle();

        expect(readGroupOpenKeys()).toStrictEqual([[], ["aspect_simple"]]);

        fireEvent.click(await findDisplayRow("Compare to previous period"));
        await waitFor(() => {
          expect(
            readServedApi().requests.calendarEvents.filter(
              isCalendarEventsTotalsCall,
            ),
          ).toHaveLength(2);
        }, BUILDER_WAIT);
        await settle();

        // Current-period calls are cached from the first load, so Compare only sends the two shifted previous-period calls.
        expect(readGroupOpenKeys()).toStrictEqual([
          [],
          [],
          ["aspect_simple"],
          ["aspect_simple"],
        ]);

        fireEvent.click(
          screen.getByRole("button", { name: "Unique names options" }),
        );
        fireEvent.click(
          await screen.findByRole("menuitem", { name: "Remove" }),
        );
        await waitFor(() => {
          expect(
            readServedApi().requests.calendarEvents.filter(
              isCalendarEventsTotalsCall,
            ),
          ).toHaveLength(4);
        }, BUILDER_WAIT);
        await settle();

        expect(readGroupOpenKeys()).toStrictEqual([
          [],
          [],
          [],
          [],
          ["aspect_simple"],
          ["aspect_simple"],
          ["aspect_simple"],
          ["aspect_simple"],
        ]);
      },
      BUILDER_TEST.timeout,
    );

    it("sends one group request for a group expanded, writes it to the link, and reads nothing else again", async () => {
      await renderCalendarRoute(createLevelsLink("table"));
      await settle();

      const { tags } = readServedApi().requests;
      const reads = readServedApi().requests.calendarEventsBatches;
      const loads = vi.mocked(loadCalendar).mock.calls.length;

      expect(readGroupOpenKeys()).toStrictEqual([[]]);

      fireEvent.click(
        await within(screen.getByTestId("layout-database-table")).findByRole(
          "button",
          { name: /2026/u },
        ),
      );
      await within(screen.getByTestId("layout-database-table")).findByRole(
        "button",
        { name: /March/u },
      );
      await settle();

      expect(readGroupOpenKeys()).toStrictEqual([[], ["year_2026"]]);
      expect(readServedApi().requests.calendarEventsBatches).toBe(reads + 1);
      expect(readServedApi().requests.tags).toStrictEqual(tags);
      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(loads);
      expect(readOpenLink()).toStrictEqual([YEAR]);
    });

    it("ends with a group open and its children drawn when it was opened while a month's reload ran", async () => {
      const body = encodeURIComponent(JSON.stringify([{ field: "tag:body" }]));

      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-04&group=${body}`,
        { api: { groupPagesDelay: 300 } },
      );

      const early = await findDayCell("2026-03-16");

      await settle();

      const first = vi.mocked(loadCalendar).mock.calls.length;
      const reloaded = getRenderedRouter().navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-03-05" }),
        to: "/",
      });

      // The pill is pressed while the reload's groups are still on their way.
      fireEvent.click(
        within(early).getByRole("button", { name: "Mercury, 1 events" }),
      );
      await reloaded;
      await settle();

      expect(vi.mocked(loadCalendar).mock.calls.length - first).toBe(1);

      // The group's events are read once after that load, by the page, not again by the layout.
      expect(
        readServedApi().requests.calendarEvents.filter(
          (call) =>
            call.grouping === undefined &&
            readCalendarEventsOpenKeys(call.filtering).includes(
              "body_planet_mercury",
            ),
        ),
      ).toHaveLength(1);

      await waitFor(() => {
        expect(
          within(early).getAllByTestId("calendar-event-pill"),
        ).toHaveLength(1);
      }, BUILDER_WAIT);

      expect(readOpenLink()).toStrictEqual([
        "2026-03-16/0:body_planet_mercury",
      ]);
    });

    it("shows the table's skeleton, not the month's groups, from the pick of Table until its load lands", async () => {
      await renderCalendarRoute(createLevelsLink("month"), {
        api: { groupPagesDelay: 300 },
      });
      await settle();

      await pickCalendarLayout("Table");

      const table = await screen.findByTestId("layout-database-table");

      expect(table.getAttribute("aria-busy")).toBe("true");
      expect(within(table).queryByRole("button", { name: /2026/u })).toBeNull();

      await within(table).findByRole("button", { name: /2026/u }, BUILDER_WAIT);

      expect(table.getAttribute("aria-busy")).toBeNull();
    });

    it("renders the second page's groups when the Page strip moves to it", async () => {
      const days = encodeURIComponent(JSON.stringify([{ field: "day" }]));

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&group=${days}&limit=1`,
      );

      const table = await screen.findByTestId("layout-database-table");
      const [firstGroup] = await within(table).findAllByRole("button", {
        expanded: false,
      });
      const firstName = firstGroup?.textContent;

      fireEvent.click(await screen.findByRole("button", { name: "Next page" }));
      await waitFor(() => {
        const [shown] = within(table).queryAllByRole("button", {
          expanded: false,
        });

        expect(shown?.textContent).toBeDefined();
        expect(shown?.textContent).not.toBe(firstName);
      }, BUILDER_WAIT);
      await settle();

      expect(
        readServedApi()
          .requests.calendarEvents.filter(
            (call) => !isCalendarEventsDatasetCall(call),
          )
          .map((read) => read.pagination?.page),
      ).toStrictEqual([1, 2]);
    });
  });

  describe("views as plain links of tag keys", () => {
    it("renders the same page when picking Signs as when pasting its URL", async () => {
      const allEvents = encodeURIComponent(
        JSON.stringify({
          combinator: "and",
          id: "root",
          rules: [],
          type: "group",
        }),
      );

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&filter=${allEvents}`,
      );
      await settle();

      const toolbar = await findToolbar();

      expect(
        within(toolbar).getByRole("group", { name: "View" }).textContent,
      ).toBe("ViewAll Events");

      fireEvent.click(within(toolbar).getByRole("button", { name: "View" }));

      const signsLink = await screen.findByRole("link", { name: /^Signs/u });
      const href = signsLink.getAttribute("href") ?? "";

      expect(href).toContain("sign_transit_full");
      expect(href).toContain("sign_zodiac_aries");

      fireEvent.click(signsLink);

      await waitFor(() => {
        expect(
          within(screen.getByTestId("calendar-toolbar")).getByRole("group", {
            name: "View",
          }).textContent,
        ).toBe("ViewSigns");
      }, BUILDER_WAIT);
      await settle();

      const pickedHref = getRenderedRouter().state.location.href;
      const pickedToolbar = screen.getByTestId("calendar-toolbar").textContent;
      const pickedTable = screen.getByTestId(
        "layout-database-table",
      ).textContent;

      expect(pickedTable).toContain("Aries");

      const { cleanup } = await import("@testing-library/react");

      cleanup();
      forgetCachedReads();

      await renderCalendarRoute(href);
      await settle();

      expect(getRenderedRouter().state.location.href).toBe(pickedHref);
      expect(screen.getByTestId("calendar-toolbar").textContent).toBe(
        pickedToolbar,
      );
      expect(screen.getByTestId("layout-database-table").textContent).toBe(
        pickedTable,
      );
    });

    it("opens a link with none of filter, group and sort on Signs at once, without waiting for facets", async () => {
      vi.mocked(loadCalendar).mockClear();
      forgetCachedReads();

      await renderCalendarRoute(
        "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
      );
      await settle();

      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(1);
      expect(
        within(await findToolbar()).getByRole("group", { name: "View" })
          .textContent,
      ).toBe("ViewSigns");
      expect(screen.getByTestId("layout-database-table").textContent).toContain(
        "Aries",
      );
    });

    it("loads a link written with tag keys against the mocked API serving keys", async () => {
      const filter = encodeURIComponent(
        JSON.stringify(
          filterGroup(
            "and",
            fieldRule("tag:aspect", "is_any_of", [
              "aspect_harmonic_harmonic-1_conjunct",
            ]),
          ),
        ),
      );
      const group = encodeURIComponent(
        JSON.stringify([
          {
            field: "tag:body",
            tags: ["body_planet_mars", "body_planet_venus"],
          },
        ]),
      );
      const open = encodeURIComponent(JSON.stringify(["/0:body_planet_mars"]));
      const sort = encodeURIComponent(
        JSON.stringify([{ direction: "asc", key: "tag", tag: "tag:body" }]),
      );

      await renderCalendarRoute(
        `/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30&filter=${filter}&group=${group}&open=${open}&sort=${sort}`,
      );
      await settle();

      const table = screen.getByTestId("layout-database-table");

      expect(table.textContent).toContain("Mars");
      expect(table.textContent).toContain("Mars Conjunct Venus");
      expect(table.textContent).not.toContain("Sun Ingress Aries");
      expect(
        readServedApi().requests.calendarEvents.some(
          (call) =>
            call.grouping === undefined &&
            readCalendarEventsOpenKeys(call.filtering).includes(
              "body_planet_mars",
            ),
        ),
      ).toBe(true);
    });

    it("does not abort an in-flight bare opening Signs load or reload when a skyfield update arrives", async () => {
      expect.hasAssertions();

      const original = await vi.importActual<typeof CalendarLoader>(
        "../components/calendar-page/components/index-calendar/calendar-loader.utilities",
      );
      const gate = createGate();
      const signals: AbortSignal[] = [];

      serveCalendarApi();
      forgetCachedReads();

      const router = getRouter();

      router.update({
        ...router.options,
        history: createMemoryHistory({
          initialEntries: [
            "/?layout=table&layout.date=2026-03-01&layout.end=2026-03-30",
          ],
        }),
        scrollRestoration: false,
      });

      // Preloading caches a ready match without recording a loaded key, so shouldReload runs during the opening load.
      await router.preloadRoute({
        search: {
          layout: "table",
          "layout.date": "2026-03-01",
          "layout.end": "2026-03-30",
        },
        to: "/",
      });

      vi.mocked(loadCalendar).mockClear();
      vi.mocked(loadCalendar).mockImplementationOnce(async (search, signal) => {
        if (signal !== undefined) {
          signals.push(signal);
        }

        await gate.wait;

        return original.loadCalendar(search, signal);
      });

      const loading = router.load();

      await waitFor(() => {
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(1);
      });

      void router.navigate({
        search: (previous) => ({ ...previous, "skyfield.lat": 51.5 }),
        to: "/",
      });
      await waitFor(() => {
        expect(router.state.location.search).toMatchObject({
          "skyfield.lat": 51.5,
        });
      });

      gate.open();
      await loading;
      render(<RouterProvider router={router} />);
      await waitFor(() => {
        expect(router.state.location.search.filter).toBeDefined();
      }, BUILDER_WAIT);
      await settle();

      expect({
        aborted: signals[0]?.aborted,
        calls: vi.mocked(loadCalendar).mock.calls.length,
      }).toStrictEqual({
        aborted: false,
        calls: 1,
      });
      expect(router.state.location.search).toMatchObject({
        "skyfield.lat": 51.5,
      });
      expect(
        within(await findToolbar()).getByRole("group", { name: "View" })
          .textContent,
      ).toBe("ViewSigns");
      expect(screen.getByTestId("layout-database-table").textContent).toContain(
        "Aries",
      );
    });
  });
});
