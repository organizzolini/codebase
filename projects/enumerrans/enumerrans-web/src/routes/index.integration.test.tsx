import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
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

/** A link's search, written the way the router writes a nested value. */
function link(search: Record<string, unknown>): string {
  const parameters = Object.entries(search).map(
    ([key, value]) =>
      `${key}=${encodeURIComponent(typeof value === "string" ? value : JSON.stringify(value))}`,
  );

  return `/?${parameters.join("&")}`;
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
      attributes: ["divisor-count", "divisor-sum", "aliquot-sum"],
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
        api.limits = {
          filterNodes: 64,
          groupingFilters: 1,
          groupingLevels: 8,
          selectingAttributes: 128,
          sortingLevels: 8,
        };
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
      link({ selecting: { attributes: ["digit-sum"] } }),
    );
    const strip = await screen.findByRole("group", { name: "Select" });

    fireEvent.click(
      within(strip).getByRole("button", { name: "Digit sum options" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        selecting: { attributes: [] },
      });
    });
  });

  it("reopens a range's Outside from the link it wrote", async () => {
    const { router } = await renderNumbersRoute(
      link({
        filtering: {
          rules: [
            { field: "digit-sum", operator: "BETWEEN", values: ["3", "6"] },
          ],
        },
      }),
    );

    fireEvent.click(
      await screen.findByRole("button", { name: "from 3 to below 6" }),
    );
    fireEvent.click(await screen.findByRole("checkbox", { name: "Outside" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        filtering: { rules: [{ field: "digit-sum", negated: true }] },
      });
    });

    const written = router.state.location.href;

    cleanup();
    await renderNumbersRoute(written);
    fireEvent.click(
      await screen.findByRole("button", { name: "outside 3 to below 6" }),
    );

    const outside = await screen.findByRole("checkbox", { name: "Outside" });

    expect(outside.getAttribute("aria-checked")).toBe("true");
  });

  it("round-trips the query state through the URL", async () => {
    const state = {
      grouping: { levels: ["parity"] },
      layout: "table",
      selecting: {
        attributes: ["digit-sum"],
        metrics: ["mean-digit-sum"],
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
        selecting: { attributes: ["divisor-count", "digit-sum"] },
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
      link({ selecting: { attributes: ["gone"] } }),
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

  it("asks for the catalog once, however often a page needs it", async () => {
    const { api, router } = await renderNumbersRoute("/");

    await screen.findByRole("link", { name: "4" });
    await router.navigate({ params: { value: "12" }, to: "/numbers/$value" });
    await screen.findByRole("region", { name: "Fields" });
    await router.navigate({
      search: { display: [], layout: "list" },
      to: "/",
    });

    await screen.findByRole("link", { name: "4" });
    await settleGraphqlMockServer();
    expect(api.catalogRequests).toBe(1);
  });

  it("shows not-found for a path no route serves", async () => {
    await renderNumbersRoute("/nope");

    await expect(
      screen.findByRole("heading", { name: "Not found" }),
    ).resolves.toBeDefined();
    expect(screen.getByText("This page does not exist.")).toBeDefined();
  });
});
