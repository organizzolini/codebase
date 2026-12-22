import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { enumerransApi } from "../../testing/api/enumerrans-api";
import { serveGraphqlApi } from "../../testing/api/graphql-api";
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

  it("round-trips the query state through the URL", async () => {
    const state = {
      display: ["mean-digit-sum"],
      grouping: { levels: ["parity"] },
      layout: "table",
      selecting: { fields: ["digit-sum"], tags: [] },
    };
    const { router } = await renderNumbersRoute(link(state));

    await screen.findByRole("button", { name: /even/u });
    expect(Route.fullPath).toBe("/");
    expect({ ...router.state.location.search }).toStrictEqual(state);

    const layout = screen.getByRole("group", { name: "Layout" });

    fireEvent.click(within(layout).getByRole("button", { name: /Layout/u }));
    fireEvent.click(await screen.findByRole("treeitem", { name: "List" }));

    await waitFor(() => {
      expect({ ...router.state.location.search }).toStrictEqual({
        ...state,
        layout: "list",
      });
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
    expect(screen.getByRole("button", { name: "Next page" })).toHaveProperty(
      "disabled",
      true,
    );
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
    await screen.findByText("Page 1 of 3 (60 total)");
    fireEvent.click(
      screen.getByRole("button", { name: "Next page of this heading" }),
    );

    await screen.findByText("Page 2 of 3 (60 total)");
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

    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toStrictEqual(["Number", "Divisor count", "Digit sum", "Tags"]);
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
        display: ["mean-digit-sum"],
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
      expect({ ...router.state.location.search }).toStrictEqual({
        display: [],
        layout: "list",
      });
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

    await expect(
      screen.findByText("The filters of Parity could not be read"),
    ).resolves.toBeDefined();
    expect(api.levelRequests).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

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
