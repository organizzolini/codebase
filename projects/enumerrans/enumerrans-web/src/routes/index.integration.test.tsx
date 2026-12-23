import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  serveGraphqlApi,
  settleGraphqlMockServer,
} from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { enumerransApi } from "../../testing/api/enumerrans-api";
import { serveNumbersApi } from "../../testing/api/numbers-api";
import { renderNumbersRoute } from "../../testing/render-route";
import { CatalogDocument } from "../graphql/generated/operations";
import { getRouter } from "../router";

import { Route } from "./index";

/** The names of the strip's facets, in order. */
function facetNames(): (null | string)[] {
  return [...selectStrip().querySelectorAll("[data-slot=query-facet]")].map(
    (facet) => facet.textContent,
  );
}

/** A link's search, written the way the router writes a nested value. */
function link(search: Record<string, unknown>): string {
  const parameters = Object.entries(search).map(
    ([key, value]) =>
      `${key}=${encodeURIComponent(typeof value === "string" ? value : JSON.stringify(value))}`,
  );

  return `/?${parameters.join("&")}`;
}

/** Opens a facet's ellipsis menu. */
async function openFacet(name: string): Promise<void> {
  fireEvent.click(
    within(selectStrip()).getByRole("button", { name: `${name} options` }),
  );
  await screen.findByRole("menu");
}

/** Renders a link, once its Select strip is drawn. */
async function renderSelect(
  search: string,
): Promise<Awaited<ReturnType<typeof renderNumbersRoute>>> {
  const rendered = await renderNumbersRoute(search);

  await screen.findByRole("group", { name: "Select" });

  return rendered;
}

/** The Select strip. */
function selectStrip(): HTMLElement {
  return screen.getByRole("group", { name: "Select" });
}

describe("index", () => {
  it("renders its page", async () => {
    serveNumbersApi();
    await renderRoute(getRouter(), "/");

    await expect(
      screen.findByRole("heading", { level: 1 }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/");
  });

  it("shows nothing above the query bar, and keeps its title", async () => {
    const { router } = await renderNumbersRoute("/");

    await screen.findByTestId("query-bar");
    expect(screen.getByRole("heading").className).toBe("sr-only");
    expect(router.state.matches.at(-1)?.meta).toContainEqual({
      title: "Enumerrans",
    });
  });

  it("keeps open and folded in the link, replacing history as headings open", async () => {
    const { api, router } = await renderNumbersRoute(
      link({ folded: ["sort"], grouping: { levels: ["parity"] } }),
    );
    const even = await screen.findByRole("button", { name: /^even /u });
    const entries = router.history.length;

    fireEvent.click(even);
    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        folded: ["sort"],
        open: { "parity/even": 1 },
      });
    });
    await screen.findByRole("link", { name: "4" });

    fireEvent.click(screen.getByRole("button", { name: /^even /u }));
    await waitFor(() => {
      expect(router.state.location.search).not.toHaveProperty("open");
    });
    expect(router.history).toHaveLength(entries);
    await settleGraphqlMockServer();
    expect(api.catalogRequests).toBe(1);
  });

  it("draws the headings a shared link opens", async () => {
    const { api } = await renderNumbersRoute(
      link({
        grouping: { levels: ["parity"] },
        open: { "parity/odd": 1 },
      }),
    );

    await screen.findByRole("link", { name: "4" });
    expect(api.numbersRequests[0]?.query.path).toStrictEqual(["parity/odd"]);
  });

  it("keeps the defaults out of the link", async () => {
    const { router } = await renderNumbersRoute("/");

    await screen.findByRole("link", { name: "4" });
    fireEvent.click(
      within(screen.getByRole("group", { name: "Layout" })).getByRole(
        "button",
        { name: /Layout/u },
      ),
    );
    fireEvent.click(await screen.findByRole("treeitem", { name: "Table" }));

    await screen.findByRole("table");
    expect({ ...router.state.location.search }).toStrictEqual({
      layout: "table",
    });
  });

  it("keeps the default fields picked under a view with its own", async () => {
    const { router } = await renderNumbersRoute(
      link({ viewing: { view: "digit-sums" } }),
    );
    await screen.findByTestId("query-bar");
    const selecting = {
      fields: ["divisor-count", "divisor-sum", "aliquot-sum"],
      tags: [],
    };

    await router.navigate({
      search: {
        display: [],
        layout: "list",
        selecting,
        viewing: { view: "digit-sums" },
      },
      to: "/",
    });

    expect({ ...router.state.location.search }).toStrictEqual({
      selecting,
      viewing: { view: "digit-sums" },
    });
  });

  it("disables the filters past the API's limit", async () => {
    await renderNumbersRoute(
      link({ grouping: { filters: ["parity/even"], levels: ["parity"] } }),
      (api) => {
        api.limits = { filterNodes: 64, groupingFilters: 1 };
      },
    );
    const strip = await screen.findByRole("group", { name: "Group" });

    fireEvent.click(
      within(strip).getByRole("button", { name: "Parity: even" }),
    );

    const odd = await screen.findByRole("treeitem", { name: /^odd/u });

    expect(odd.getAttribute("aria-disabled")).toBe("true");
  });

  it("caps nothing under an API that lists no limits", async () => {
    await renderNumbersRoute("/", (api) => {
      api.limits = undefined;
    });

    await expect(
      screen.findByRole("link", { name: "4" }),
    ).resolves.toBeDefined();
  });

  it("keeps an emptied selection in the link", async () => {
    const { router } = await renderNumbersRoute(
      link({ selecting: { fields: ["digit-sum"], tags: [] } }),
    );
    const strip = await screen.findByRole("group", { name: "Select" });

    fireEvent.click(
      within(strip).getByRole("button", { name: "Digit sum options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        selecting: { fields: [], tags: [] },
      });
    });
  });

  describe("the select strip over the link's three lists", () => {
    const THREE = {
      selecting: {
        fields: ["digit-sum", "divisor-count"],
        metrics: ["mean-digit-sum"],
        tags: ["prime", "abundant"],
      },
    };

    it("reads an existing link and leaves it byte for byte", async () => {
      const search = link(THREE);
      const { api, router } = await renderSelect(search);

      expect(facetNames()).toStrictEqual([
        "Digit sum",
        "Divisor count",
        "Prime",
        "Abundant",
        "Mean digit sum",
      ]);
      expect(router.state.location.href).toBe(search);

      await waitFor(() => {
        expect(api.numbersRequests[0]?.query.selecting).toStrictEqual({
          fields: ["digit-sum", "divisor-count"],
          tags: ["prime", "abundant"],
        });
      });
    });

    it.each([
      ["Digit sum", "Move left", "Move right"],
      ["Divisor count", "Move right", "Move left"],
      ["Prime", "Move left", "Move right"],
      ["Abundant", "Move right", "Move left"],
    ])("moves %s within its own list only", async (name, stuck, free) => {
      await renderSelect(link(THREE));
      await openFacet(name);

      expect(
        screen
          .getByRole("menuitem", { name: stuck })
          .getAttribute("aria-disabled"),
      ).toBe("true");
      expect(
        screen
          .getByRole("menuitem", { name: free })
          .getAttribute("aria-disabled"),
      ).not.toBe("true");
    });

    it("writes a move and a tick to the link as three lists", async () => {
      const { router } = await renderSelect(link(THREE));

      await openFacet("Prime");
      fireEvent.click(screen.getByRole("menuitem", { name: "Move right" }));

      await waitFor(() => {
        expect(router.state.location.href).toBe(
          link({
            selecting: {
              fields: ["digit-sum", "divisor-count"],
              metrics: ["mean-digit-sum"],
              tags: ["abundant", "prime"],
            },
          }),
        );
      });

      fireEvent.click(
        within(selectStrip()).getByRole("button", { name: "Select" }),
      );
      const tree = await screen.findByRole("tree");
      fireEvent.click(within(tree).getByRole("treeitem", { name: /^Fields/u }));
      fireEvent.click(
        within(tree).getByRole("treeitem", { name: /^Repetend length/u }),
      );

      await waitFor(() => {
        expect(router.state.location.href).toBe(
          link({
            selecting: {
              fields: ["digit-sum", "divisor-count", "repetend-length"],
              metrics: ["mean-digit-sum"],
              tags: ["abundant", "prime"],
            },
          }),
        );
      });
    });

    it("offers Fields, Tags and Metrics as plain branches without boxes", async () => {
      await renderSelect(link(THREE));
      fireEvent.click(
        within(selectStrip()).getByRole("button", { name: "Select" }),
      );
      const tree = await screen.findByRole("tree");
      const rows = within(tree).getAllByRole("treeitem");

      expect(rows.map((row) => row.getAttribute("aria-checked"))).toStrictEqual(
        [null, null, null],
      );
      expect(
        rows.map((row) => row.querySelector("[data-slot=checkbox]")),
      ).toStrictEqual([null, null, null]);
      expect(
        within(tree).queryByRole("button", { name: /options|beneath/u }),
      ).toBeNull();
      expect(
        within(tree).getByRole("treeitem", { name: /^Metrics/u }).textContent,
      ).toContain("Worked out for each group.");
    });
  });

  it("round-trips the query state through the URL", async () => {
    const state = {
      grouping: { levels: ["parity"] },
      layout: "table",
      selecting: {
        fields: ["digit-sum"],
        metrics: ["mean-digit-sum"],
        tags: [],
      },
    };
    const { router } = await renderNumbersRoute(link(state));

    await screen.findByRole("button", { name: /even/u });
    expect(Route.fullPath).toBe("/");
    expect({ ...router.state.location.search }).toStrictEqual(state);

    const layout = screen.getByRole("group", { name: "Layout" });

    fireEvent.click(within(layout).getByRole("button", { name: /Layout/u }));
    fireEvent.click(await screen.findByRole("treeitem", { name: "List" }));

    const { layout: _layout, ...rest } = state;

    await waitFor(() => {
      expect({ ...router.state.location.search }).toStrictEqual(rest);
    });
  });

  it("asks for nothing under a closed heading, and one read when it opens", async () => {
    const { api } = await renderNumbersRoute(
      link({ grouping: { levels: ["parity"] } }),
    );

    await screen.findByRole("button", { name: /even/u });
    await settleGraphqlMockServer();
    expect(api.levelRequests).toHaveLength(1);
    expect(api.levelRequests[0]?.query.path ?? []).toStrictEqual([]);
    expect(api.numbersRequests).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: /even/u }));

    await waitFor(() => {
      expect(api.numbersRequests).toHaveLength(1);
    });
    expect(api.numbersRequests[0]?.query.path).toStrictEqual(["parity/even"]);
    expect(api.levelRequests).toHaveLength(1);
  });

  it("shows the last page and total, and stops Next at the last page", async () => {
    const { router } = await renderNumbersRoute(
      link({ pagination: { page: 2, size: 25 } }),
      (api) => {
        api.totals.numbers = 60;
      },
    );

    await screen.findByText("26 to 50 of 60");
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));

    await screen.findByText("51 to 60 of 60");
    expect(
      screen
        .getByRole("button", { name: "Next page" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    expect(router.state.location.search).toMatchObject({
      pagination: { page: 3, size: 25 },
    });
  });

  it("pages an opened heading on its own, leaving the URL's page alone", async () => {
    const { api, router } = await renderNumbersRoute(
      link({
        grouping: { levels: ["parity"] },
        pagination: { page: 1, size: 25 },
      }),
      (apiHandle) => {
        apiHandle.totals.numbers = 60;
      },
    );

    fireEvent.click(await screen.findByRole("button", { name: /even/u }));
    const pager = await screen.findByRole("group", { name: "even pager" });

    fireEvent.click(within(pager).getByRole("button", { name: "Next page" }));

    await screen.findByRole("button", { name: "even 26 to 50 of 60" });
    expect(api.numbersRequests.at(-1)?.query).toMatchObject({
      pagination: { page: 2, size: 25 },
      path: ["parity/even"],
    });
    expect(
      api.levelRequests.every(({ query }) => query.pagination.page === 1),
    ).toBe(true);
    expect(router.state.location.search).toMatchObject({
      pagination: { page: 1, size: 25 },
    });
  });

  it("opens a heading into a level while grouping levels remain", async () => {
    const { api } = await renderNumbersRoute(
      link({ grouping: { levels: ["parity", "size"] } }),
    );

    fireEvent.click(await screen.findByRole("button", { name: /odd/u }));

    await screen.findByRole("button", { name: /large/u });
    expect(api.levelRequests).toHaveLength(2);
    expect(api.levelRequests[1]?.query.path).toStrictEqual(["parity/odd"]);
    expect(api.numbersRequests).toHaveLength(0);
  });

  it("shows the selected fields as the table's columns", async () => {
    await renderNumbersRoute(
      link({
        layout: "table",
        selecting: { fields: ["divisor-count", "digit-sum"], tags: [] },
      }),
    );

    const table = await screen.findByRole("table");

    await within(table).findByRole("rowheader", { name: "4" });

    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toStrictEqual(["Number", "Divisor count", "Digit sum"]);
    expect(within(table).getAllByRole("row")).toHaveLength(4);
  });

  it("links each number to its page in the list and the table", async () => {
    await renderNumbersRoute(link({ layout: "list" }));

    const listLink = await screen.findByRole("link", { name: "2" });

    expect(listLink.getAttribute("href")).toBe("/numbers/2");

    fireEvent.click(
      within(screen.getByRole("group", { name: "Layout" })).getByRole(
        "button",
        { name: /Layout/u },
      ),
    );
    fireEvent.click(await screen.findByRole("treeitem", { name: "Table" }));

    const table = await screen.findByRole("table");

    expect(
      within(table).getByRole("link", { name: "4" }).getAttribute("href"),
    ).toBe("/numbers/4");
  });

  it("never sends the layout or the display to the API", async () => {
    const { api } = await renderNumbersRoute(
      link({
        display: ["compact"],
        grouping: { levels: ["parity"] },
        layout: "table",
      }),
    );

    fireEvent.click(await screen.findByRole("button", { name: /even/u }));
    await waitFor(() => {
      expect(api.numbersRequests).toHaveLength(1);
    });

    for (const { query } of [...api.levelRequests, ...api.numbersRequests]) {
      expect(Object.keys(query)).not.toContain("layout");
      expect(Object.keys(query)).not.toContain("display");
    }
  });

  it("names a stale slug and offers the defaults", async () => {
    const { router } = await renderNumbersRoute(
      link({ selecting: { fields: ["gone"], tags: [] } }),
      (api) => {
        api.fail("No field is named gone.", "NOT_FOUND");
      },
    );

    await expect(
      screen.findByText("No field is named gone."),
    ).resolves.toBeDefined();
    fireEvent.click(screen.getByRole("link", { name: "Back to the defaults" }));

    await waitFor(() => {
      expect({ ...router.state.location.search }).toStrictEqual({});
    });
  });

  it("names a catalog the API does not know, and offers the defaults", async () => {
    await renderNumbersRoute("/", (api) => {
      api.failCatalog("No catalog is served.", "NOT_FOUND");
    });

    await expect(
      screen.findByText("No catalog is served."),
    ).resolves.toBeDefined();
    expect(
      screen.getByRole("link", { name: "Back to the defaults" }),
    ).toBeDefined();
  });

  it("shows a catalog that could not be reached at all", async () => {
    await renderNumbersRoute("/", () => {
      serveGraphqlApi(
        enumerransApi.query(CatalogDocument, () => HttpResponse.error()),
      );
    });

    await expect(
      screen.findByText("The numbers could not be read"),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Something went wrong!")).toBeNull();
  });

  it("shows a filter read that failed, and reads again on retry", async () => {
    const { api } = await renderNumbersRoute("/", (served) => {
      served.fail("Down.", "INTERNAL");
    });

    const strip = await screen.findByRole("group", { name: "Filter" });

    fireEvent.click(within(strip).getByRole("button", { name: "Filter" }));

    const tree = await screen.findByRole("tree");

    fireEvent.click(within(tree).getByRole("treeitem", { name: /^Parity/u }));

    // The numbers failed too, and offer their own retry.
    const failed = await screen.findByText(
      "The filters of Parity could not be read",
    );
    const failure = z
      .instanceof(HTMLElement)
      .parse(failed.closest('[data-testid="query-failure"]'));
    expect(api.levelRequests).toHaveLength(1);

    fireEvent.click(within(failure).getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(api.levelRequests).toHaveLength(2);
    });
  });

  it("asks again for failed filters as their group is expanded again", async () => {
    const { api } = await renderNumbersRoute("/", (served) => {
      served.fail("Down.", "INTERNAL");
    });
    const strip = await screen.findByRole("group", { name: "Filter" });

    fireEvent.click(within(strip).getByRole("button", { name: "Filter" }));
    const tree = await screen.findByRole("tree");
    const press = (): void => {
      fireEvent.click(within(tree).getByRole("treeitem", { name: /^Parity/u }));
    };

    press();

    await expect(
      within(tree).findByText("Could not load"),
    ).resolves.toBeDefined();

    api.recover();
    press();
    press();

    await expect(
      within(tree).findByRole("treeitem", { name: /^even/u }),
    ).resolves.toBeDefined();
    expect(api.levelRequests).toHaveLength(2);
    expect(
      screen.queryByText("The filters of Parity could not be read"),
    ).toBeNull();
  });

  it("shows not-found for a path no route serves", async () => {
    await renderNumbersRoute("/nope");

    await expect(
      screen.findByRole("heading", { name: "Not found" }),
    ).resolves.toBeDefined();
    expect(screen.getByText("This page does not exist.")).toBeDefined();
  });
});
