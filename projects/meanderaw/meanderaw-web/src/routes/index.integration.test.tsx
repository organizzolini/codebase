import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderRoute } from "@codebase/testing/react";

import { serveMeandersPageApi } from "../../testing/meanders-page-api";
import { getRouter } from "../router";

import { Route } from "./index";

// The real root renders a whole `<html>` document, which cannot mount inside
// the `<div>` a test renders into, so routes are rendered under a bare root.
vi.mock(import("./__root"), async () => {
  const { createRootRoute } = await import("@tanstack/react-router");

  return { Route: createRootRoute() };
});

/** Opens a filter facet's actions by its name. */
async function openActions(name: string): Promise<HTMLElement> {
  const filter = await screen.findByRole("group", { name: "Filter" });

  fireEvent.click(within(filter).getByRole("button", { name }));

  return screen.findByRole("menu");
}

/** Opens a strip's menu: the columns of an arranging strip, else its tree. */
async function openMenu(strip: string): Promise<HTMLElement> {
  const group = await screen.findByRole("group", { name: strip });

  fireEvent.click(within(group).getByRole("button", { name: strip }));

  return ["Filter", "Group", "Sort"].includes(strip)
    ? screen.findByTestId("attribute-menu")
    : screen.findByRole("tree");
}

/** The path of a link holding a query. */
function pathOf(query: Record<string, unknown>): string {
  const search = new URLSearchParams(
    Object.entries(query).map(([key, value]) => [
      key,
      typeof value === "string" ? value : JSON.stringify(value),
    ]),
  );

  return `/?${search.toString()}`;
}

/** Presses a row of a menu by the start of its name. */
function press(menu: HTMLElement, name: string): HTMLElement {
  const row = within(menu).getByRole("treeitem", {
    name: new RegExp(`^${name}`, "u"),
  });

  fireEvent.click(row);

  return row;
}

/** Ticks a row by its box, which a row that opens needs. */
function tick(row: HTMLElement): void {
  fireEvent.click(
    row.querySelector('[data-slot="attribute-box"]') ?? expect.fail("No box."),
  );
}

const ROWS_4 = {
  condition: { field: "rows", operator: "IS", values: ["4"] },
};

describe("index", () => {
  it("renders its page", async () => {
    serveMeandersPageApi();
    await renderRoute(getRouter(), "/");

    await expect(
      screen.findByRole("heading", { level: 1 }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/");
    await screen.findByRole("button", { name: /^Arcade /u });
  });

  it("reads rows 4, grouped by pattern, for a link that names nothing", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    const router = getRouter();
    await renderRoute(router, "/");
    await screen.findByRole("button", { name: /^Arcade /u });

    expect(api.levels[0]).toStrictEqual({
      filtering: { root: { and: [ROWS_4] } },
      grouping: { levels: ["pattern"] },
      pagination: { page: 1, size: 50 },
      selecting: { attributes: ["rows", "columns", "pattern"] },
      sorting: {
        levels: [
          { field: "rows", order: "ASCENDING" },
          { field: "columns", order: "ASCENDING" },
        ],
      },
    });
    expect(router.state.location.href).toBe("/");
    expect(api.attributeReads).toBe(1);
  });

  it("gives a link without rows 4, keeping its own filters", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(
      getRouter(),
      pathOf({
        filtering: {
          rules: [{ field: "pattern", operator: "IS", values: ["comb"] }],
        },
        grouping: { levels: [] },
      }),
    );
    await screen.findByText(/04x02y6a6a6a6a/u);

    expect(api.rows[0]?.filtering).toStrictEqual({
      root: {
        and: [
          ROWS_4,
          {
            condition: { field: "pattern", operator: "IS", values: ["comb"] },
          },
        ],
      },
    });
    expect(api.rows[0]?.grouping).toBeUndefined();
  });

  it.each([
    ["is empty", { filtering: { rules: [] } }],
    ["has a bad filter", { filtering: "nonsense" }],
    [
      "has a blank rows filter",
      { filtering: { rules: [{ field: "rows", operator: "IS", values: [] }] } },
    ],
    [
      "filters another field",
      {
        filtering: {
          rules: [{ field: "columns", operator: "IS", values: ["2"] }],
        },
      },
    ],
  ])("starts rows at 4 for a link that %s", async (_case, query) => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(getRouter(), pathOf(query));
    await screen.findByRole("button", { name: /^Arcade /u });

    expect(api.levels.at(-1)?.filtering?.root.and).toContainEqual(ROWS_4);
  });

  it("keeps a link's negated rows filter", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(
      getRouter(),
      pathOf({
        filtering: {
          rules: [
            {
              field: "rows",
              negated: true,
              operator: "IS",
              values: ["3"],
            },
          ],
        },
      }),
    );
    await screen.findByRole("button", { name: /^Arcade /u });

    expect(api.levels.at(-1)?.filtering).toStrictEqual({
      root: {
        and: [
          {
            not: {
              condition: { field: "rows", operator: "IS", values: ["3"] },
            },
          },
        ],
      },
    });
  });

  it("keeps rows through the bar, which offers no way to remove or join it", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(
      getRouter(),
      pathOf({
        filtering: {
          rules: [{ field: "pattern", operator: "IS", values: ["comb"] }],
        },
      }),
    );
    await screen.findByRole("button", { name: /^Arcade /u });

    const rows = await openActions("Rows");

    expect(within(rows).queryByRole("menuitem", { name: "Remove" })).toBeNull();
    expect(within(rows).queryByRole("menuitem", { name: /^Or/u })).toBeNull();

    fireEvent.keyDown(rows, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    fireEvent.click(
      within(await openActions("Pattern")).getByRole("menuitem", {
        name: "Remove",
      }),
    );

    await waitFor(() => {
      expect(api.levels.at(-1)?.filtering).toStrictEqual({
        root: { and: [ROWS_4] },
      });
    });
  });

  it("compares a count by the number typed", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(getRouter(), "/");
    await screen.findByRole("button", { name: /^Arcade /u });

    const filters = await openMenu("Filter");
    press(filters, "Lines");
    press(filters, "Dot Count");
    fireEvent.change(
      within(filters).getByRole("combobox", { name: "Comparison" }),
      {
        target: { value: "AT_LEAST" },
      },
    );
    const input = within(filters).getByRole("spinbutton", { name: "Value" });
    fireEvent.change(input, { target: { value: "2" } });
    fireEvent.submit(input);

    await waitFor(() => {
      expect(api.levels.at(-1)?.filtering).toStrictEqual({
        root: {
          and: [
            ROWS_4,
            {
              condition: {
                field: "dot-count",
                operator: "AT_LEAST",
                values: ["2"],
              },
            },
          ],
        },
      });
    });
  });

  it("filters by any value of a root ticked, rows kept", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(getRouter(), "/");
    await screen.findByRole("button", { name: /^Arcade /u });

    const filters = await openMenu("Filter");
    tick(within(filters).getByRole("treeitem", { name: /^Patterns/u }));

    await waitFor(() => {
      expect(api.levels.at(-1)?.filtering).toStrictEqual({
        root: {
          and: [
            ROWS_4,
            { condition: { field: "patterns", operator: "ANY", values: [] } },
          ],
        },
      });
    });
  });

  it("sorts by a root, and says why a second would reach too far", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    const router = getRouter();
    await renderRoute(
      router,
      pathOf({ sorting: { levels: [{ field: "size", order: "ASCENDING" }] } }),
    );
    await screen.findByRole("button", { name: /^Arcade /u });

    expect(api.levels[0]?.sorting?.levels).toStrictEqual([
      { field: "size", order: "ASCENDING" },
    ]);

    const sorts = await openMenu("Sort");
    // Size reaches 2 attributes, which is the fixture's whole limit.
    const lines = within(sorts).getByRole("treeitem", { name: /^Lines/u });
    tick(lines);

    expect(lines.textContent).toContain("Sorting limit reached: attributes 2.");
    expect(router.state.location.search.sorting?.levels).toHaveLength(1);
  });

  it.each([
    ["arcade", "Arcade"],
    ["comb", "Comb"],
  ])(
    "sends the filter of the %s view, beside the required one",
    async (slug, name) => {
      expect.hasAssertions();

      const api = serveMeandersPageApi();
      await renderRoute(getRouter(), "/");
      await screen.findByRole("button", { name: /^Arcade /u });
      press(await openMenu("View"), name);

      await waitFor(() => {
        expect(api.levels.at(-1)?.filtering).toStrictEqual({
          root: {
            and: [
              ROWS_4,
              {
                condition: { field: "pattern", operator: "IS", values: [slug] },
              },
            ],
          },
        });
      });
    },
  );

  it("keeps Compact and Repeats together in the link", async () => {
    expect.hasAssertions();

    serveMeandersPageApi();
    const router = getRouter();
    await renderRoute(router, pathOf({ grouping: { levels: [] } }));
    await screen.findByText("04x02y6a6a6a6ar12");

    press(await openMenu("Display"), "Compact");
    await waitFor(() => {
      expect(router.state.location.search.display).toStrictEqual(["compact"]);
    });
    fireEvent.click(await screen.findByRole("button", { name: "All options" }));
    const rest = await screen.findByTestId("sheet-list");
    fireEvent.click(within(rest).getByText("Display"));
    fireEvent.keyDown(await screen.findByRole("slider", { hidden: true }), {
      key: "ArrowRight",
    });

    await screen.findByText("04x02y6a6a6a6ar13");
    expect(router.state.location.search.display).toStrictEqual([
      "compact",
      "repeats-13",
    ]);

    press(screen.getByTestId("sheet-list"), "Compact");

    await waitFor(() => {
      expect(router.state.location.search.display).toStrictEqual([
        "repeats-13",
      ]);
    });
  });

  it("starts rows at 4 again on the way back to the defaults", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(
      getRouter(),
      pathOf({
        filtering: {
          rules: [{ field: "rows", operator: "IS", values: ["3"] }],
        },
        viewing: { view: "nope" },
      }),
    );

    fireEvent.click(
      await screen.findByRole("link", { name: "Back to the defaults" }),
    );
    await screen.findByRole("button", { name: /^Arcade /u });

    expect(api.levels.at(-1)?.filtering).toStrictEqual({
      root: { and: [ROWS_4] },
    });
  });

  it("reads back a link the page wrote", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    const router = getRouter();
    await renderRoute(router, "/");
    fireEvent.click(await screen.findByRole("button", { name: /^Arcade /u }));
    await screen.findByText(/04x02y6a6a6a6a/u);
    const { href } = router.state.location;
    cleanup();
    await renderRoute(getRouter(), href);

    // The second reading of the link, by another client, draws the same rows.
    await screen.findByText(/04x02y6a6a6a6a/u);

    expect(api.rows).toHaveLength(2);
    expect(api.rows[1]).toStrictEqual(api.rows[0]);
    expect(api.rows[1]?.path).toStrictEqual(["pattern/arcade"]);
  });

  it("says an unknown slug cannot be read, with the way back", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(getRouter(), pathOf({ viewing: { view: "nope" } }));

    await expect(
      screen.findByText("No view is named nope."),
    ).resolves.toBeDefined();
    expect(api.rows).toHaveLength(0);
    expect(api.levels).toHaveLength(0);

    fireEvent.click(screen.getByRole("link", { name: "Back to the defaults" }));
    await screen.findByRole("button", { name: /^Arcade /u });
  });

  it("offers to try again when the attributes cannot be read", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    api.failure = "Down.";
    await renderRoute(getRouter(), "/");

    const retry = await screen.findByRole("button", { name: "Try again" });
    api.failure = undefined;
    fireEvent.click(retry);

    await expect(
      screen.findByRole("button", { name: /^Arcade /u }),
    ).resolves.toBeDefined();
  });

  it("keeps the rows rule when a view is picked", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    const router = getRouter();
    await renderRoute(
      router,
      pathOf({
        filtering: {
          rules: [{ field: "rows", operator: "IS", values: ["3"] }],
        },
      }),
    );
    await screen.findByRole("button", { name: /^Arcade /u });
    const views = await openMenu("View");
    fireEvent.click(within(views).getByRole("treeitem", { name: /^Comb/u }));

    await waitFor(() => {
      expect(api.levels.at(-1)?.filtering).toStrictEqual({
        root: {
          and: [
            {
              condition: { field: "rows", operator: "IS", values: ["3"] },
            },
            {
              condition: { field: "pattern", operator: "IS", values: ["comb"] },
            },
          ],
        },
      });
    });
    expect(router.state.location.search.viewing).toStrictEqual({
      view: "comb",
    });
  });

  it("says a view no meander matches at these rows has no results", async () => {
    const api = serveMeandersPageApi();
    api.isEmpty = true;
    await renderRoute(getRouter(), pathOf({ viewing: { view: "comb" } }));

    await expect(screen.findByText("No results")).resolves.toBeDefined();
    expect(api.levels.at(-1)?.filtering).toStrictEqual({
      root: {
        and: [
          ROWS_4,
          {
            condition: { field: "pattern", operator: "IS", values: ["comb"] },
          },
        ],
      },
    });
  });

  it("redraws the cards at new repeats without asking the API again", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    const router = getRouter();
    await renderRoute(router, pathOf({ grouping: { levels: [] } }));
    const drawing = await screen.findByRole("img", {
      name: "Drawing of meander 04x02y6a6a6a6a",
    });
    const before = drawing.getAttribute("src");

    expect(screen.getByText("04x02y6a6a6a6ar12")).toBeDefined();

    await openMenu("Display");
    fireEvent.keyDown(await screen.findByRole("slider", { hidden: true }), {
      key: "ArrowRight",
    });

    await screen.findByText("04x02y6a6a6a6ar13");
    expect(
      screen.getByRole("img", { hidden: true, name: /^Drawing of/u }),
    ).not.toHaveProperty("src", before);
    expect(router.state.location.search.display).toStrictEqual(["repeats-13"]);
    expect(api.rows).toHaveLength(1);
    expect(api.levels).toHaveLength(0);
  });

  it("lists an attribute no meander has, greyed out", async () => {
    expect.hasAssertions();

    serveMeandersPageApi();
    await renderRoute(getRouter(), "/");
    await screen.findByRole("button", { name: /^Arcade /u });
    const filters = await openMenu("Filter");
    press(filters, "Pieces");

    expect(
      within(filters)
        .getByRole("treeitem", { name: /^Unseen/u })
        .getAttribute("aria-disabled"),
    ).toBe("true");
  });

  it("shows a link's query while the attributes are read, its view named", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    const release = api.hold();
    await renderRoute(
      getRouter(),
      pathOf({
        grouping: { levels: ["pattern"] },
        viewing: { view: "arcade" },
      }),
    );

    const view = await screen.findByRole("group", { name: "View" });
    expect(within(view).getByText("Arcade")).toBeDefined();
    expect(
      within(screen.getByRole("group", { name: "Group" })).getByText("Pattern"),
    ).toBeDefined();
    expect(api.levels).toHaveLength(0);

    release();

    await screen.findByRole("button", { name: /^Arcade /u });
    expect(screen.getByRole("group", { name: "View" })).toBe(view);
  });

  it("leaves the default sort in place after a change made while the attributes are read", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    const release = api.hold();
    const router = getRouter();
    await renderRoute(router, "/");
    await screen.findByRole("group", { name: "Layout" });
    const layouts = await openMenu("Layout");
    press(layouts, "Table");

    await waitFor(() => {
      expect(router.state.location.search).toHaveProperty("layout", "table");
    });
    expect(router.state.location.search).not.toHaveProperty("sorting");
    expect(router.state.location.search).not.toHaveProperty("grouping");
    expect(router.state.location.search).not.toHaveProperty("selecting");

    release();

    await screen.findByRole("table");
    expect(router.state.location.search).not.toHaveProperty("sorting");
  });
});
