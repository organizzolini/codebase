import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetFollowing } from "../../../../src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities";
import {
  fieldRule,
  filterGroup,
  filterLink,
  tagRule,
} from "../../../event-filters";
import { getRenderedRouter, renderCalendarRoute } from "../../../render-route";
import { setViewportWidth } from "../../../viewport";
import { DAG_FIXTURE_TAGS, FIXTURE_TAGS } from "../../calendar-fixture";
import {
  BUILDER_TEST,
  BUILDER_WAIT,
  findDisplayRow,
  findDisplaySymbol,
  findMonthEvent,
  findPickedDisplaySymbol,
  findToolbar,
  queryMonthEvent,
  queryMonthEvents,
} from "../../calendar-page";
import { isCalendarEventsEventPageCall, readServedApi } from "../calendar-api";

import { ALL_EVENTS } from "./calendar-route-helpers";

// The loader's reads are counted through the spy, which still reads.
vi.mock(
  import("../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities"),
  async (importOriginal) => {
    const original = await importOriginal();

    return { ...original, loadCalendar: vi.fn(original.loadCalendar) };
  },
);

// The route helper builds its own router, so the one it built is kept for
// a test that navigates it.
vi.mock(import("../../../../src/router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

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

describe("index", () => {
  beforeEach(() => {
    resetFollowing();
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
});
