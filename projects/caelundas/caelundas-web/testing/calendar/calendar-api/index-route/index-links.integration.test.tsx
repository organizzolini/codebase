import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { setViewportWidth } from "../../../browser/viewport";
import {
  dateParameter,
  dateRule,
  excludingRule,
  filteringParameter,
  filterLink,
  filterRule,
  monthParameter,
  monthRule,
  selectingParameter,
  sortingParameter,
} from "../../../event-filters";
import { renderCalendarRoute } from "../../../render-route";
import { FIXTURE_ATTRIBUTES } from "../../calendar-fixture";
import {
  attributeRowElement,
  BUILDER_TEST,
  BUILDER_WAIT,
  findDisplayRow,
  findMonthEvent,
  findToolbar,
  openAttributeRow,
  openStripMenu,
  queryMonthEvent,
  queryMonthEvents,
  tickAttributeRow,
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

/** Types a range into the Filter menu's panel of an event's field, and applies it. */
async function applyRange(
  field: string,
  [from, to]: readonly [string, string],
): Promise<{
  menu: HTMLElement;
  router: ReturnType<typeof getRenderedRouter>;
}> {
  setViewportWidth(1280);
  await renderCalendarRoute(`/?${monthParameter("2026-03-01")}`);
  await openStripMenu("Filter");
  await openAttributeRow("root-event");
  await openAttributeRow(field);
  const menu = screen.getByTestId("attribute-menu");
  fireEvent.change(within(menu).getByRole("combobox", { name: "Comparison" }), {
    target: { value: "BETWEEN" },
  });
  fireEvent.change(within(menu).getByRole("spinbutton", { name: /From/u }), {
    target: { value: from },
  });
  fireEvent.change(within(menu).getByRole("spinbutton", { name: /To/u }), {
    target: { value: to },
  });
  fireEvent.click(within(menu).getByRole("button", { name: "Apply" }));

  return { menu, router: getRenderedRouter() };
}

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
        filterRule("body", "IS", ["body-venus"]),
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
        filterRule("body-polarity", "IS", ["body-polarity-benefic"]),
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
          filterRule("body", "IS", ["body-mercury"]),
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
        filterRule("body", "IS", ["body-venus"]),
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
        filterRule("body", "IS", ["body-sun", "body-venus"]),
        {
          ...filterRule("simple-aspect", "IS", ["simple-aspect"]),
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
      `/?filtering=${encodeURIComponent(JSON.stringify({ rules: [], type: "group" }))}`,
    );

    await expect(screen.findByRole("alert")).resolves.toBeDefined();
  });

  it("ignores the rules that are not finished", async () => {
    await renderCalendarRoute(
      filterLink([filterRule("body", "IS", []), dateRule("2026-03-01")]),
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
      screen.findByPlaceholderText("Filter by…"),
    ).resolves.toBeDefined();
    await waitFor(() => {
      expect(attributeRowElement("root-event")).toBeDefined();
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
      await openAttributeRow("root-event");
      await openAttributeRow("body");
      await tickAttributeRow("body-mercury");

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
          filterRule("body", "IS", ["body-venus"]),
          filterRule("sign", "IS", ["sign-aries"]),
          filterRule("simple-aspect", "IS", []),
          dateRule("2026-03-01"),
        ]),
      );

      const pills = await screen.findByTestId("filter-strip", {}, BUILDER_WAIT);

      await within(pills).findByText("Body", {}, BUILDER_WAIT);

      expect(
        within(pills).getAllByText(/^(Body|Sign|Simple Aspect)$/u),
      ).toHaveLength(3);

      fireEvent.click(within(pills).getByRole("button", { name: "Sign" }));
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
        filterRule("body", "IS", ["body-venus"]),
        dateRule("2026-03-01"),
      ]),
    );

    fireEvent.click(
      await screen.findByRole("button", { name: /^Filter/u }, BUILDER_WAIT),
    );
    const pills = await screen.findByRole("list", { name: "Picked" });

    expect(within(pills).getByRole("button", { name: "Body" })).toBeDefined();
    expect(screen.getByRole("button", { name: /^Filter/u }).textContent).toBe(
      "Filter1",
    );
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
        grouping: { levels: ["sign"] },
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
      JSON.stringify({ levels: ["month", "end-month"] }),
    );

    await renderCalendarRoute(
      `/?${monthParameter("2026-03-04")}&layout=table&grouping=${group}`,
    );

    const strip = await screen.findByTestId("group-strip", {}, BUILDER_WAIT);

    await within(strip).findByRole("button", { name: "Start" }, BUILDER_WAIT);

    expect(within(strip).getByRole("button", { name: "End" })).toBeDefined();
    expect(
      within(strip).getAllByRole("button", { name: "Month" }),
    ).toHaveLength(2);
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
        filtering: { rules: [dateRule("2026-03-08", "2026-03-14")] },
        layout: "calendar-week",
      });
    });

    fireEvent.click(
      await screen.findByRole("button", { name: "Open 2026-03-12" }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        display: ["emojis", "colors"],
        filtering: { rules: [dateRule("2026-03-12")] },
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
        filtering: { rules: [dateRule("2026-03-12")] },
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
        filtering: { rules: [dateRule("2026-03-01", "2026-04-04")] },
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
      expect(
        JSON.stringify(router.state.location.search.filtering?.rules),
      ).toContain("body-mars");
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
      expect(router.state.location.search.sorting?.levels).toStrictEqual([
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
      `/?${dateParameter("2026-03-01")}&${sortingParameter(sort)}`,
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
    expect(router.state.location.search).toHaveProperty("sorting", {
      levels: sort,
    });
  });

  it("shows the API's refusal of an attribute column, keeping the link", async () => {
    const columns = selectingParameter(["name", "body"]);

    await renderCalendarRoute(
      `/?layout=table&display=%5B%5D&${monthParameter("2026-03-01")}&${columns}`,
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
    expect(router.state.location.search.selecting).toStrictEqual({
      attributes: ["name", "body"],
    });
  });

  it("shows the refusal of an absent attribute in group, sort or select", async () => {
    const staleGroup = encodeURIComponent(
      JSON.stringify({
        filters: [
          "sign/sign-aries",
          "sign/sign-taurus",
          "body/body_south-lunar-node",
        ],
        levels: ["sign", "body"],
      }),
    );
    const staleSort = sortingParameter([
      { field: "sign", order: "ASCENDING" },
      { field: "removed_root", order: "ASCENDING" },
    ]);
    const staleFilter = filterLink([
      filterRule("sign", "IS", ["sign-portion-whole"]),
      excludingRule("temporality", "IS", ["temporality-boundary"]),
      dateRule("2026-03-01"),
    ]);
    const staleColumns = selectingParameter(["name", "body", "removed_root"]);

    await renderCalendarRoute(
      `${staleFilter}&layout=table&display=%5B%5D&grouping=${staleGroup}&${staleSort}&${staleColumns}`,
    );

    const error = await screen.findByTestId("layout-error", {}, BUILDER_WAIT);

    expect(error.textContent).toContain(
      'selecting: No column, attribute or metric is named "removed_root".',
    );
  });

  it.each([
    [
      "a filter past the API's cap",
      filteringParameter([
        {
          field: "body",
          operator: "IS",
          values: Array.from({ length: 60 }, (_, index) => `body-${index}`),
        },
      ]),
      "filtering: A filter holds at most 45 rules and values.",
    ],
    [
      "an attribute grouped at two levels",
      `grouping=${encodeURIComponent(JSON.stringify({ levels: ["body", "body-mars"] }))}`,
      "grouping: Each group level names one attribute of its own.",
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
    const blockedGroup = encodeURIComponent(
      JSON.stringify({ levels: ["body-mars"] }),
    );

    await renderCalendarRoute(
      `/?layout=table&${monthParameter("2026-03-01")}&grouping=${blockedGroup}`,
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
      filterRule("body", "IS", ["body-venus"]),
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
      JSON.stringify(
        getRenderedRouter().state.location.search.filtering?.rules,
      ),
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

  it("reads a link's roots written out, drawing and keeping them as made", async () => {
    const grouping = { levels: ["root-event"] };
    const sorting = {
      levels: [{ field: "root-event", order: "DESCENDING" as const }],
    };
    const except = filterRule("root-event", "ANY", ["body-sun"]);

    setViewportWidth(1280);
    await renderCalendarRoute(
      `/?layout=table&${filteringParameter([except, monthRule("2026-03-01")])}&grouping=${encodeURIComponent(JSON.stringify(grouping))}&${sortingParameter(sorting.levels)}`,
    );
    const router = getRenderedRouter();
    const strip = await screen.findByRole(
      "group",
      { name: "Group" },
      BUILDER_WAIT,
    );

    await expect(
      within(strip).findByRole("button", { name: /^Event \(\d+\)$/u }),
    ).resolves.toBeDefined();
    expect(
      within(screen.getByRole("group", { name: "Sort" })).getByRole("button", {
        name: /^Sorted by Event \(\d+\), descending$/u,
      }),
    ).toBeDefined();

    const calls = await waitFor(() => {
      const made = readServedApi().requests.calendarEvents.filter(
        ({ grouping: levels }) => levels !== undefined,
      );

      expect(made).not.toHaveLength(0);

      return made;
    }, BUILDER_WAIT);

    for (const { filtering, grouping: levels = [], sorting: sorts } of calls) {
      const sent = [
        ...levels.flat(),
        ...(sorts ?? []).map(({ field }) => field),
      ];

      // Start's first step comes first, and the columns shown sort.
      expect(sent).toContain("century");
      expect(sent).toContain("start");
      expect(sent.filter((field) => field.startsWith("root-"))).toHaveLength(0);
      expect(sorts?.length ?? 0).toBeLessThanOrEqual(8);
      // A filter's root goes as it is.
      expect(JSON.stringify(filtering)).toContain('"root-event"');
    }

    expect(router.state.location.search.grouping).toStrictEqual(grouping);
    expect(router.state.location.search.sorting).toStrictEqual(sorting);
    expect(router.state.location.search.filtering?.rules).toContainEqual(
      except,
    );

    // A column's sort starts from the link's, writing out the root it is in.
    const heading = await waitFor(() => {
      const found = screen
        .getAllByTestId("table-header-cell")
        .find((cell) => cell.textContent === "Start");

      if (!found) throw new Error("No Start column.");

      return found;
    });
    fireEvent.contextMenu(within(heading).getByText("Start"));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Sort ascending" }),
    );

    await waitFor(() => {
      const levels = router.state.location.search.sorting?.levels;

      expect(levels?.[0]).toStrictEqual({
        field: "start",
        order: "ASCENDING",
      });
      expect(levels?.slice(1).map(({ field }) => field)).toContain("end");
    });

    expect(router.state.location.search.grouping).toStrictEqual(grouping);
  });

  it.each([
    ["hour", "9", ""],
    ["hour", "9", "24"],
    ["hour", "1.5", "5"],
    ["duration", "", "5"],
    ["duration", "1.5", "90"],
  ])(
    "draws the page after %s between %j and %j is typed",
    async (field, from, to) => {
      const { router } = await applyRange(field, [from, to]);

      await waitFor(() => {
        expect(router.state.location.search.filtering?.rules).toContainEqual(
          filterRule(field, "BETWEEN", [from, to]),
        );
      });
      await waitFor(() => {
        expect(
          document.querySelector("section")?.getAttribute("aria-busy"),
        ).toBe("false");
      }, BUILDER_WAIT);

      expect(screen.queryByTestId("layout-error")).toBeNull();
    },
  );

  it.each(["hour", "duration"])(
    "writes no reversed %s, saying why",
    async (field) => {
      const { menu, router } = await applyRange(field, ["9", "4"]);

      await expect(within(menu).findByRole("alert")).resolves.toBeDefined();
      expect(
        JSON.stringify(router.state.location.search.filtering),
      ).not.toContain(field);
      expect(screen.queryByTestId("layout-error")).toBeNull();
    },
  );

  it("opens a link with Select folded", async () => {
    setViewportWidth(1280);
    await renderCalendarRoute("/?layout=table&folded=%5B%22select%22%5D");
    const strip = await screen.findByTestId("select-strip", {}, BUILDER_WAIT);

    expect(
      within(strip).getByRole("button", { name: /facets?,/u }),
    ).toBeDefined();
  });
});
