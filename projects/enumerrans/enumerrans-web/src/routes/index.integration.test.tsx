import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import {
  serveGraphqlApi,
  settleGraphqlMockServer,
} from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { enumerransApi } from "../../testing/api/enumerrans-api";
import {
  FIXTURE_ATTRIBUTES,
  serveNumbersApi,
} from "../../testing/api/numbers-api";
import { renderNumbersRoute } from "../../testing/render-route";
import { VIEWS } from "../components/numbers-page/numbers-page.constants";
import { AttributesDocument } from "../graphql/generated/operations";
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

  it("keeps open headings in the link, replacing history as they open", async () => {
    const { api, router } = await renderNumbersRoute(
      link({ grouping: { facets: ["parity"] } }),
    );
    const even = await screen.findByRole("button", { name: /^even /u });
    const entries = router.history.length;

    fireEvent.click(even);
    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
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
    expect(api.attributeRequests).toBe(1);
  });

  it("draws the headings a shared link opens", async () => {
    const { api } = await renderNumbersRoute(
      link({
        grouping: { facets: ["parity"] },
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
        {
          name: /Layout/u,
        },
      ),
    );
    fireEvent.click(await screen.findByRole("treeitem", { name: "Table" }));

    await screen.findByRole("table");
    expect({ ...router.state.location.search }).toStrictEqual({
      layout: "table",
    });
  });

  it.each(VIEWS.map(({ query, slug }) => [slug, query] as const))(
    "asks the API for what %s sets, and keeps the link as it was",
    async (view, query) => {
      const { api, router } = await renderNumbersRoute(
        link({ viewing: { view } }),
      );

      await waitFor(() => {
        expect(api.facetRequests).toHaveLength(1);
      });

      expect(api.facetRequests[0]?.query).toMatchObject({
        grouping: query?.grouping,
        selecting: { attributes: query?.selecting?.attributes },
        ...(query?.sorting && { sorting: query.sorting }),
      });
      expect(api.facetRequests[0]?.query.filtering === undefined).toBe(
        query?.filtering === undefined,
      );
      expect({ ...router.state.location.search }).toStrictEqual({
        viewing: { view },
      });
    },
  );

  it("names a view the site does not know, reading no numbers", async () => {
    const { api } = await renderNumbersRoute(
      link({ viewing: { view: "gone" } }),
    );

    await expect(
      screen.findByText("No view is named gone."),
    ).resolves.toBeDefined();
    expect(
      screen.getByRole("link", { name: "Back to the defaults" }),
    ).toBeDefined();
    await settleGraphqlMockServer();
    expect(api.facetRequests).toHaveLength(0);
    expect(api.numbersRequests).toHaveLength(0);
  });

  it("keeps an emptied selection in the link", async () => {
    const { router } = await renderNumbersRoute(
      link({ selecting: { attributes: ["digit-sum"] } }),
    );
    const strip = await screen.findByRole("group", { name: "Select" });

    fireEvent.click(within(strip).getByRole("button", { name: "Digit sum" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        selecting: { attributes: [] },
      });
    });
  });

  it("reopens a range left out from the link it wrote", async () => {
    const { router } = await renderNumbersRoute(
      link({
        filtering: {
          rules: [
            { field: "digit-sum", operator: "BETWEEN", values: ["3", "6"] },
          ],
        },
      }),
    );

    fireEvent.click(await screen.findByRole("button", { name: "is between" }));
    fireEvent.click(
      await screen.findByRole("menuitemradio", { name: "is not between" }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        filtering: { rules: [{ field: "digit-sum", negated: true }] },
      });
    });

    const written = router.state.location.href;

    cleanup();
    await renderNumbersRoute(written);

    await expect(
      screen.findByRole("button", { name: "is not between" }),
    ).resolves.toBeDefined();
    expect(screen.getByRole("button", { name: "3 to 6" })).toBeDefined();
  });

  it("reads a link's ranges back beside its typed filter, and clears them", async () => {
    const rules = [
      { field: "parity", negated: true, operator: "IS", values: ["odd"] },
      { field: "digit-sum", operator: "AT_LEAST", values: ["3"] },
    ];
    const { router } = await renderNumbersRoute(link({ filtering: { rules } }));

    await expect(
      screen.findByRole("button", { name: "is none of" }),
    ).resolves.toBeDefined();
    expect(screen.getByRole("button", { name: "is at least" })).toBeDefined();
    expect(router.state.location.search).toMatchObject({
      filtering: { rules },
    });

    fireEvent.click(await screen.findByRole("button", { name: "odd" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: "odd" }));

    await waitFor(() => {
      expect(router.state.location.search).toMatchObject({
        filtering: { rules: [rules[1]] },
      });
    });
  });

  it.each([["no-such-set"], ["digit-sum-by-ten"]])(
    "shows %s as not found",
    async (field) => {
      await renderNumbersRoute(
        link({
          filtering: { rules: [{ field, operator: "IS", values: ["odd"] }] },
        }),
      );

      await expect(
        screen.findByText(`No group is named ${field}.`),
      ).resolves.toBeDefined();
    },
  );

  it("round-trips the query state through the URL", async () => {
    const state = {
      grouping: { facets: ["parity"] },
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
      link({ grouping: { facets: ["parity"] } }),
    );

    await screen.findByRole("button", { name: /even/u });
    await settleGraphqlMockServer();
    expect(api.facetRequests).toHaveLength(1);
    expect(api.facetRequests[0]?.query.path ?? []).toStrictEqual([]);
    expect(api.numbersRequests).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: /even/u }));

    await waitFor(() => {
      expect(api.numbersRequests).toHaveLength(1);
    });
    expect(api.numbersRequests[0]?.query.path).toStrictEqual(["parity/even"]);
    expect(api.facetRequests).toHaveLength(1);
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
        grouping: { facets: ["parity"] },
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
    await waitFor(() => {
      expect(api.numbersRequests.at(-1)?.query).toMatchObject({
        pagination: { page: 2, size: 25 },
        path: ["parity/even"],
      });
    });
    expect(
      api.facetRequests.every(({ query }) => query.pagination.page === 1),
    ).toBe(true);
    expect(router.state.location.search).toMatchObject({
      pagination: { page: 1, size: 25 },
    });
  });

  it("opens a heading into another facet while any remain", async () => {
    const { api } = await renderNumbersRoute(
      link({ grouping: { facets: ["parity", "size"] } }),
    );

    fireEvent.click(await screen.findByRole("button", { name: /odd/u }));

    await screen.findByRole("button", { name: /large/u });
    expect(api.facetRequests).toHaveLength(2);
    expect(api.facetRequests[1]?.query.path).toStrictEqual(["parity/odd"]);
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

  const DEFAULTS = ["divisor-count", "divisor-sum", "aliquot-sum"];

  it.each([
    [
      "the served defaults",
      DEFAULTS,
      ["Divisor count", "Divisor sum", "Aliquot sum"],
    ],
    [
      "changed defaults",
      ["digit-sum", "repetend-length"],
      ["Digit sum", "Repetend length"],
    ],
  ])(
    "opens with %s as its columns, in the API's order",
    async (_case, selected, names) => {
      const { api } = await renderNumbersRoute(
        link({ layout: "table" }),
        () => {
          serveGraphqlApi(
            enumerransApi.query(AttributesDocument, () =>
              HttpResponse.json({
                data: {
                  attributes: {
                    ...FIXTURE_ATTRIBUTES,
                    attributes: FIXTURE_ATTRIBUTES.attributes.map((row) => ({
                      ...row,
                      isSelectingDefault: selected.includes(row.slug),
                    })),
                  },
                },
              }),
            ),
          );
        },
      );
      const table = await screen.findByRole("table");

      await within(table).findByRole("rowheader", { name: "4" });

      expect(
        within(table)
          .getAllByRole("columnheader")
          .map((header) => header.textContent),
      ).toStrictEqual(["Number", ...names]);
      expect(api.numbersRequests[0]?.query).toStrictEqual({
        pagination: { page: 1, size: 50 },
        selecting: { attributes: selected },
      });
    },
  );

  it("links each number to its page in the list and the table", async () => {
    await renderNumbersRoute(link({ layout: "list" }));

    const listLink = await screen.findByRole("link", { name: "2" });

    expect(listLink.getAttribute("href")).toBe("/numbers/2");

    fireEvent.click(
      within(screen.getByRole("group", { name: "Layout" })).getByRole(
        "button",
        {
          name: /Layout/u,
        },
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
        grouping: { facets: ["parity"] },
        layout: "table",
      }),
    );

    fireEvent.click(await screen.findByRole("button", { name: /even/u }));
    await waitFor(() => {
      expect(api.numbersRequests).toHaveLength(1);
    });

    for (const { query } of [...api.facetRequests, ...api.numbersRequests]) {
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

  it("names attributes the API does not know, and offers the defaults", async () => {
    await renderNumbersRoute("/", (api) => {
      api.failAttributes("No attributes are served.", "NOT_FOUND");
    });

    await expect(
      screen.findByText("No attributes are served."),
    ).resolves.toBeDefined();
    expect(
      screen.getByRole("link", { name: "Back to the defaults" }),
    ).toBeDefined();
  });

  it("shows attributes that could not be reached at all", async () => {
    await renderNumbersRoute("/", () => {
      serveGraphqlApi(
        enumerransApi.query(AttributesDocument, () => HttpResponse.error()),
      );
    });

    await expect(
      screen.findByText("The numbers could not be read"),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Something went wrong!")).toBeNull();
  });

  it("asks for the attributes once, however often a page needs it", async () => {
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
    expect(api.attributeRequests).toBe(1);
  });

  it("shows not-found for a path no route serves", async () => {
    await renderNumbersRoute("/nope");

    await expect(
      screen.findByRole("heading", { name: "Not found" }),
    ).resolves.toBeDefined();
    expect(screen.getByText("This page does not exist.")).toBeDefined();
  });

  it("shows and changes a link's query while the attributes are read", async () => {
    let release: (() => void) | undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const { api, router } = await renderNumbersRoute(
      link({
        filtering: {
          rules: [{ field: "parity", operator: "IS", values: ["even"] }],
        },
        grouping: { facets: ["parity"] },
      }),
      () => {
        serveGraphqlApi(
          enumerransApi.query(AttributesDocument, async () => {
            await held;

            return HttpResponse.json({
              data: { attributes: FIXTURE_ATTRIBUTES },
            });
          }),
        );
      },
    );

    const filter = await screen.findByRole("group", { name: "Filter" });
    expect(within(filter).getByText(/Even/u)).toBeDefined();
    const group = screen.getByRole("group", { name: "Group" });

    // Removed before anything is read, so that it is never asked for.
    fireEvent.click(within(group).getByRole("button", { name: "Parity" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: /Remove/u }));
    await waitFor(() => {
      expect(router.state.location.search.grouping?.facets).toStrictEqual([]);
    });
    expect(api.facetRequests).toHaveLength(0);
    expect(api.numbersRequests).toHaveLength(0);

    release?.();

    await screen.findByRole("link", { name: "4" });
    expect(screen.getByRole("group", { name: "Filter" })).toBe(filter);
    expect(api.facetRequests).toHaveLength(0);
    expect(api.numbersRequests).toHaveLength(1);
  });
});
