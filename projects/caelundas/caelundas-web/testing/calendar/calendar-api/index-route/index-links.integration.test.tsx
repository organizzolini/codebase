import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { setViewportWidth } from "../../../browser/viewport";
import {
  dateParameter,
  dateRule,
  filterLink,
  filterRule,
  monthParameter,
} from "../../../event-filters";
import { renderCalendarRoute } from "../../../render-route";
import { FIXTURE_ATTRIBUTES } from "../../calendar-fixture";
import {
  BUILDER_TEST,
  BUILDER_WAIT,
  findDisplayRow,
  findMonthEvent,
  findToolbar,
  getFieldRow,
  queryMonthEvent,
  queryMonthEvents,
} from "../../calendar-page";
import { isCalendarEventsEventPageCall, readServedApi } from "../calendar-api";

import { getRenderedRouter } from "./calendar-route-helpers";

// The route helper builds its own router, so the one it built is kept for
// a test that navigates it.
vi.mock(import("../../../../src/router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

// The right-click filter and sort test takes over 5 seconds in a full coverage
// run, and a cold CI runner can be over three times slower: past the
// project's 15 seconds.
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
  it("restores the filters a link holds", async () => {
    await renderCalendarRoute(
      filterLink([
        filterRule("body", "IS_ANY_OF", ["body-venus"]),
        dateRule("2026-03-01"),
      ]),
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

  it("filters by a value of another field the events carry", async () => {
    await renderCalendarRoute(
      filterLink([
        filterRule("body-polarity", "IS_ANY_OF", ["body-polarity-benefic"]),
        dateRule("2026-03-01"),
      ]),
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
        filterLink([
          filterRule("body", "IS_ANY_OF", ["body-mercury"]),
          dateRule("2026-03-01"),
        ]),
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
      filterLink([
        filterRule("body", "IS_ANY_OF", ["body-venus"]),
        dateRule("2026-05-01"),
      ]),
    );

    await expect(
      screen.findByText("No events this month"),
    ).resolves.toBeDefined();
    expect(screen.queryByText("No events match the filters")).toBeNull();
  });

  it("restores rules and a negated one from a link", async () => {
    await renderCalendarRoute(
      filterLink([
        filterRule("body", "IS_ANY_OF", ["body-sun", "body-venus"]),
        {
          ...filterRule("simple-aspect", "IS_ANY_OF", ["simple-aspect"]),
          negated: true,
        },
        dateRule("2026-03-01"),
      ]),
    );

    await expect(
      findMonthEvent(/^Venus Ingress Aries/u),
    ).resolves.toBeDefined();
    expect(queryMonthEvent(/^Mars Conjunct Venus/u)).toBeNull();
  });

  it("shows the error screen for a filter in the old tree shape", async () => {
    await renderCalendarRoute(
      `/?filter=${encodeURIComponent(JSON.stringify({ rules: [], type: "group" }))}`,
    );

    await expect(screen.findByRole("alert")).resolves.toBeDefined();
  });

  it("ignores the rules that are not finished", async () => {
    await renderCalendarRoute(
      filterLink([filterRule("body", "IS_ANY_OF", []), dateRule("2026-03-01")]),
    );

    await expect(findMonthEvent(/^Sun Ingress Aries/u)).resolves.toBeDefined();
    expect(screen.queryByText("No events match the filters")).toBeNull();
  });

  it("opens the Filter list over the calendar, with attributes to search", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);

    fireEvent.click(
      within(await findToolbar()).getByRole("button", {
        name: /^Filter(,|$)/u,
      }),
    );

    await expect(
      screen.findByPlaceholderText("Filter by..."),
    ).resolves.toBeDefined();
    await waitFor(() => {
      expect(getFieldRow("Body")).toBeDefined();
    });
  });

  it(
    "filters the calendar by a value ticked in the Filter list",
    BUILDER_TEST,
    async () => {
      await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);
      fireEvent.click(
        within(await findToolbar()).getByRole("button", {
          name: /^Filter(,|$)/u,
        }),
      );
      const body = await waitFor(() => getFieldRow("Body"), BUILDER_WAIT);

      fireEvent.keyDown(body, { key: "ArrowRight" });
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
          screen.queryAllByRole("button", { name: /^Direction, / }).length,
        ).toBeGreaterThan(0);
        // Mercury has no simple aspect, which the unfiltered month's groups held.
        expect(
          screen.queryAllByRole("button", { name: /^Simple Aspect, / }),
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
        filterLink([
          filterRule("body", "IS_ANY_OF", ["body-venus"]),
          filterRule("sign", "IS_ANY_OF", ["sign-aries"]),
          filterRule("simple-aspect", "IS_ANY_OF", []),
          dateRule("2026-03-01"),
        ]),
      );

      const pills = await screen.findByTestId("filter-strip", {}, BUILDER_WAIT);

      await within(pills).findByText("Body", {}, BUILDER_WAIT);

      expect(
        within(pills).getAllByText(/^(Body|Sign|Simple Aspect)$/u),
      ).toHaveLength(3);

      fireEvent.click(
        within(pills).getByRole("button", { name: "Sign options" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Remove" }, BUILDER_WAIT),
      );

      // The month's groups are read under the looser filter before any is opened, since opening one writes the link and would race the filter's own write.
      await expect(
        screen.findAllByRole(
          "button",
          { name: /^Simple Aspect, / },
          BUILDER_WAIT,
        ),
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
      filterLink([
        filterRule("body", "IS_ANY_OF", ["body-venus"]),
        dateRule("2026-03-01"),
      ]),
    );

    const pills = await screen.findByTestId("filter-strip", {}, BUILDER_WAIT);

    await expect(
      within(pills).findByText("Body", {}, BUILDER_WAIT),
    ).resolves.toBeDefined();
    expect(within(pills).getByRole("button", { name: "Filter" })).toBeDefined();
  });

  it("turns the colors off and on again from the Display menu", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);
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
            .getAttribute("aria-checked"),
        ).toBe(String(isSelected));
      });
    }
  });

  it("switches the symbols to emojis and back from the Display menu", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);
    await screen.findByRole("heading", { level: 1 });

    for (const isChecked of [true, false]) {
      fireEvent.click(await findDisplayRow("Emojis"));

      // The link now holds the pick, and the box reads it back.
      await waitFor(() => {
        expect(
          screen
            .getByRole("treeitem", { name: /^Emojis/u })
            .getAttribute("aria-checked"),
        ).toBe(String(isChecked));
      });
    }
  });

  it("searches the events' text from a link", async () => {
    await renderCalendarRoute(
      filterLink([
        filterRule("text", "CONTAINS", ["ingress"]),
        dateRule("2026-03-01"),
      ]),
    );

    await expect(findMonthEvent(/^Sun Ingress Aries/u)).resolves.toBeDefined();
    expect(queryMonthEvent(/^Mars Conjunct Venus/u)).toBeNull();
  });

  it("draws the group strip from the link at once, not from the reload still running", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-04")}`);
    const router = getRenderedRouter();

    await screen.findByRole("button", { name: "Open the week of 2026-03-12" });

    // While the loader runs, its grouping is still the default's, which the strip would name by its internal id.
    let sawInternalId = false;
    const observer = new MutationObserver(() => {
      sawInternalId ||= document.body.textContent.includes("attributes");
    });

    observer.observe(document.body, {
      characterData: true,
      childList: true,
      subtree: true,
    });
    await router.navigate({
      search: (previous) => ({
        ...previous,
        group: [["sign"]],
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
      JSON.stringify([["month"], ["end-month"]]),
    );

    await renderCalendarRoute(
      `/?${monthParameter("2026-03-04")}&layout=table&group=${group}`,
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
    await renderCalendarRoute(
      `/?${dateParameter("2026-03-04")}&display=%5B%22emojis%22%2C%22colors%22%5D`,
    );
    const router = getRenderedRouter();

    fireEvent.click(
      await screen.findByRole("button", {
        name: "Open the week of 2026-03-12",
      }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        display: ["emojis", "colors"],
        filter: [dateRule("2026-03-08", "2026-03-14")],
        layout: "calendar-week",
      });
    });

    fireEvent.click(
      await screen.findByRole("button", { name: "Open 2026-03-12" }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        display: ["emojis", "colors"],
        filter: [dateRule("2026-03-12")],
        layout: "calendar-day",
      });
    });
  });

  it("opens a day's level from its right-click menu, keeping the rest of the link", async () => {
    await renderCalendarRoute(
      `/?${dateParameter("2026-03-04")}&display=%5B%22emojis%22%2C%22colors%22%2C%22all-day-contracted%22%5D`,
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
        display: ["emojis", "colors"],
        filter: [dateRule("2026-03-12")],
        layout: "calendar-day",
      });
    });

    // The all-day state belongs to the layout it was set in, so the day opens in Name.
    expect(router.state.location.search).toMatchObject({
      display: ["emojis", "colors"],
    });

    fireEvent.contextMenu(
      await screen.findByRole("button", { name: "Open 2026-03-12" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Open month" }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        filter: [dateRule("2026-03-01", "2026-04-04")],
        layout: "calendar-month",
      });
    });
  });

  it("filters and sorts by an event's attributes from its right-click menu in the month, which lists no timing to group by", async () => {
    await renderCalendarRoute(`/?${dateParameter("2026-03-01")}`);
    const router = getRenderedRouter();

    fireEvent.contextMenu(await findPillTrigger());
    fireEvent.click(await screen.findByRole("menuitem", { name: "Filter by" }));
    const readsBeforeFilter = readServedApi().requests.calendarEvents.filter(
      isCalendarEventsEventPageCall,
    ).length;

    fireEvent.click(await screen.findByRole("treeitem", { name: /^Mars/u }));

    await waitFor(() => {
      expect(JSON.stringify(router.state.location.search.filter)).toContain(
        "body-mars",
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
        { field: "group", order: "ASCENDING" },
        { field: "duration", order: "ASCENDING" },
      ]);
    });

    fireEvent.contextMenu(await findPillTrigger());
    fireEvent.click(await screen.findByRole("menuitem", { name: "Group by" }));
    await screen.findByRole("treeitem", { name: /^Mars/u });

    expect(screen.queryByText(/Start · Month/u)).toBeNull();
  });

  it("shows the API's refusal of an attribute sort, keeping the link", async () => {
    const sort = [{ field: "simple-aspect-square", order: "ASCENDING" }];

    await renderCalendarRoute(
      `/?${dateParameter("2026-03-01")}&sort=${encodeURIComponent(JSON.stringify(sort))}`,
      {
        api: {
          attributes: FIXTURE_ATTRIBUTES.map((attribute) =>
            attribute.id === "simple-aspect-square"
              ? { ...attribute, hiddenFrom: ["sort"] }
              : attribute,
          ),
        },
      },
    );
    const router = getRenderedRouter();
    const error = await screen.findByTestId("layout-error", {}, BUILDER_WAIT);

    expect(error.textContent).toContain("isSortable");
    expect(router.state.location.search).toHaveProperty("sort", sort);
  });

  it("shows the API's refusal of an attribute column, keeping the link", async () => {
    const columns = encodeURIComponent(JSON.stringify(["name", "body"]));

    await renderCalendarRoute(
      `/?layout=table&display=%5B%5D&${monthParameter("2026-03-01")}&select=${columns}`,
      {
        api: {
          attributes: FIXTURE_ATTRIBUTES.map((attribute) =>
            attribute.id === "body"
              ? { ...attribute, hiddenFrom: ["select"] }
              : attribute,
          ),
        },
      },
    );
    const router = getRenderedRouter();
    const error = await screen.findByTestId("layout-error", {}, BUILDER_WAIT);

    expect(error.textContent).toContain("isSelectable");
    expect(router.state.location.search.select).toStrictEqual(["name", "body"]);
  });

  it("shows the refusal of an absent attribute in group, sort or select", async () => {
    const staleGroup = encodeURIComponent(
      JSON.stringify([
        ["sign-aries", "sign-taurus"],
        ["body-sun", "body_south-lunar-node"],
      ]),
    );
    const staleSort = encodeURIComponent(
      JSON.stringify([
        { field: "sign", order: "ASCENDING" },
        { field: "removed_root", order: "ASCENDING" },
      ]),
    );
    const staleFilter = filterLink([
      filterRule("sign", "IS_ANY_OF", ["sign-portion-whole"]),
      filterRule("temporality", "IS_NONE_OF", ["temporality-boundary"]),
      dateRule("2026-03-01"),
    ]);
    const staleColumns = encodeURIComponent(
      JSON.stringify(["name", "body", "removed_root"]),
    );

    await renderCalendarRoute(
      `${staleFilter}&layout=table&display=%5B%5D&group=${staleGroup}&sort=${staleSort}&select=${staleColumns}`,
    );

    const error = await screen.findByTestId("layout-error", {}, BUILDER_WAIT);

    expect(error.textContent).toContain(
      'select: No column, attribute or metric is named "removed_root".',
    );
  });

  it.each([
    [
      "a filter past the API's cap",
      `filter=${encodeURIComponent(
        JSON.stringify([
          {
            field: "body",
            operator: "IS_ANY_OF",
            values: Array.from({ length: 60 }, (_, index) => `body-${index}`),
          },
        ]),
      )}`,
      "filter: A filter holds at most 45 rules and values.",
    ],
    [
      "a group level mixing attributes",
      `group=${encodeURIComponent(JSON.stringify([["sign", "body"]]))}`,
      "group: Each group level names one attribute of its own.",
    ],
    [
      "an attribute grouped at two levels",
      `group=${encodeURIComponent(JSON.stringify([["body"], ["body-mars"]]))}`,
      "group: Each group level names one attribute of its own.",
    ],
  ])("refuses %s, telling the reader", async (_name, parameter, message) => {
    expect.hasAssertions();

    await renderCalendarRoute(`/?${parameter}`);

    await expect(screen.findByText(message)).resolves.toHaveProperty(
      "textContent",
      message,
    );
  });

  it("renders LayoutError when a link names a flag-blocked attribute in group", async () => {
    const blockedGroup = encodeURIComponent(JSON.stringify([["body-mars"]]));

    await renderCalendarRoute(
      `/?layout=table&${monthParameter("2026-03-01")}&group=${blockedGroup}`,
      {
        api: {
          attributes: FIXTURE_ATTRIBUTES.map((attribute) =>
            attribute.id === "body"
              ? { ...attribute, hiddenFrom: ["group"] }
              : attribute,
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

  it("keeps a link filtering by an attribute the Filter menu leaves out", async () => {
    const hiddenFilter = filterLink([
      filterRule("body", "IS_ANY_OF", ["body-venus"]),
      dateRule("2026-03-01"),
    ]);

    await renderCalendarRoute(hiddenFilter, {
      api: {
        attributes: FIXTURE_ATTRIBUTES.map((attribute) =>
          attribute.id === "body-venus"
            ? { ...attribute, hiddenFrom: ["filter", "group"] }
            : attribute,
        ),
      },
    });

    await expect(
      findMonthEvent(/^Venus Ingress Aries/u),
    ).resolves.toBeDefined();

    expect(screen.queryByTestId("layout-error")).toBeNull();
    expect(
      JSON.stringify(getRenderedRouter().state.location.search.filter),
    ).toContain("body-venus");
  });

  it("keeps the all-day state in the link, and never loads again for it", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-week&${dateParameter("2026-03-04")}`,
    );
    const router = getRenderedRouter();
    const api = readServedApi();

    fireEvent.click(
      await screen.findByRole("button", { name: /^W\d+: Name/u }),
    );
    await screen.findByRole("button", { name: /^W\d+: Card/u });

    expect(router.state.location.search).toMatchObject({
      display: ["colors", "all-day-expanded"],
    });
    // The week's page, then one for each of its two event types.
    expect(
      api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
    ).toHaveLength(3);
  });
});
