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

/** Opens a strip's menu and returns its tree. */
async function openMenu(strip: string): Promise<HTMLElement> {
  const group = await screen.findByRole("group", { name: strip });

  fireEvent.click(within(group).getByRole("button", { name: strip }));

  return screen.findByRole("tree");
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

const ROWS_4 = {
  condition: { field: "rows", operator: "IS", values: ["rows-4"] },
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
          rules: [{ field: "columns", operator: "IS", values: ["columns-2"] }],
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
              values: ["rows-3"],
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
              condition: { field: "rows", operator: "IS", values: ["rows-3"] },
            },
          },
        ],
      },
    });
  });

  it("keeps rows through the bar, which offers no way to remove it", async () => {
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

    const filter = within(screen.getByRole("group", { name: "Filter" }));
    fireEvent.click(filter.getByRole("button", { name: "Rows options" }));
    await screen.findByRole("menu");

    expect(screen.queryByRole("menuitem", { name: "Remove" })).toBeNull();

    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    fireEvent.click(filter.getByRole("button", { name: "Pattern options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(api.levels.at(-1)?.filtering).toStrictEqual({
        root: { and: [ROWS_4] },
      });
    });
  });

  it("starts rows at 4 again on the way back to the defaults", async () => {
    expect.hasAssertions();

    const api = serveMeandersPageApi();
    await renderRoute(
      getRouter(),
      pathOf({
        filtering: {
          rules: [{ field: "rows", operator: "IS", values: ["rows-3"] }],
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

    serveMeandersPageApi();
    const router = getRouter();
    vi.spyOn(router.options.context.queryClient, "query").mockRejectedValueOnce(
      new Error("Down."),
    );
    await renderRoute(router, "/");

    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));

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
          rules: [{ field: "rows", operator: "IS", values: ["rows-3"] }],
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
              condition: { field: "rows", operator: "IS", values: ["rows-3"] },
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

    expect(
      within(filters)
        .getByRole("treeitem", { name: /^Unseen/u })
        .getAttribute("aria-disabled"),
    ).toBe("true");
  });
});
