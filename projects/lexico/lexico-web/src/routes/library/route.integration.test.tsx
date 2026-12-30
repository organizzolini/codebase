import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import {
  graphqlMockServer,
  settleGraphqlMockServer,
} from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { lexicoApi } from "../../../testing/lexico-api";
import { serveLibraryApi } from "../../../testing/library-api";
import { toLibrarySearch } from "../../components/library-page/library-page.utilities";
import { TextReaderDocument } from "../../graphql/generated/operations";
import { getRouter } from "../../router";

import { Route } from "./route";

/** The application's router, whose reads retry at once. */
function getRetryingRouter(): ReturnType<typeof getRouter> {
  const router = getRouter();
  const { queryClient } = router.options.context;
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 },
  });

  return router;
}

/** A link's search, written the way the router writes a nested value. */
function link(search: Record<string, unknown>): string {
  const parameters = Object.entries(search).map(
    ([key, value]) =>
      `${key}=${encodeURIComponent(typeof value === "string" ? value : JSON.stringify(value))}`,
  );

  return `/library?${parameters.join("&")}`;
}

async function pickLayout(name: string): Promise<void> {
  fireEvent.click(
    await screen.findByRole("button", { expanded: false, name: /^Layout/u }),
  );
  fireEvent.click(await screen.findByRole("treeitem", { name }));
}

describe("route", () => {
  it("renders its page", async () => {
    serveLibraryApi();
    await renderRoute(getRouter(), "/library");

    await expect(
      screen.findByRole("heading", { level: 1 }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/library");

    const heading = screen.getByRole("heading", { level: 1 });

    expect(heading.textContent).toBe("Library");
    // On a phone the sidebar's button is fixed over the top of the page.
    expect(heading.closest("section")?.className).toContain("max-md:pt-10");
    await settleGraphqlMockServer();
  });

  it("titles the page plainly without a search, and by one", async () => {
    serveLibraryApi();
    const router = getRouter();
    await renderRoute(router, "/library");

    expect(router.state.matches.at(-1)?.meta).toStrictEqual([
      { title: "Lexico - Library" },
      {
        content:
          "Browse Latin authors, their books and texts, with their era and dates",
        name: "description",
      },
    ]);

    await router.navigate({ search: toLibrarySearch("Ovid"), to: "/library" });

    await waitFor(() => {
      expect(router.state.matches.at(-1)?.meta).toStrictEqual([
        { title: "Lexico - Library: Ovid" },
        {
          content:
            "Browse Latin authors, their books and texts matching Ovid, with their era and dates",
          name: "description",
        },
      ]);
    });
    await settleGraphqlMockServer();
  });

  it.each([
    ["a search", { search: "Vergil" }],
    ["a number for a search", { search: 70 }],
    [
      "every filter",
      {
        authorYearsMinimum: -100,
        eras: ["CLASSICAL"],
        group: ["ERA"],
        limit: 100,
        lineCountMaximum: 5,
        page: 3,
        provinces: ["Roma"],
        sort: [{ direction: "ASCENDING", field: "AUTHOR_NAME" }],
      },
    ],
    ["values it never took", { group: "x", page: -1, sort: "{" }],
  ])(
    "opens an old link with %s as the default page, and clean",
    async (_, search) => {
      const api = serveLibraryApi();
      const router = getRouter();

      await renderRoute(router, link(search));

      await expect(
        screen.findByRole("button", { name: /^Ovid /u }),
      ).resolves.toBeDefined();
      expect(screen.queryByRole("alert")).toBeNull();
      expect(api.facetRequests).toHaveLength(1);
      expect(api.facetRequests[0]?.query).toStrictEqual({
        grouping: { facets: ["author", "work"] },
        pagination: { page: 1, size: 50 },
        selecting: { attributes: ["author-full-name", "era", "author-years"] },
      });
      // `renderRoute` leaves out what tidies the address as the page opens.
      expect({
        ...router.buildLocation({ search: true, to: "." }).search,
      }).toStrictEqual({});

      fireEvent.click(screen.getByRole("button", { name: /^Ovid /u }));

      // What a change writes holds nothing of the old link.
      await waitFor(() => {
        expect({ ...router.state.location.search }).toStrictEqual({
          open: { "author/ovid": 1 },
        });
      });
      await settleGraphqlMockServer();
    },
  );

  it("opens a shared link as it was, and Back undoes a change to it", async () => {
    const api = serveLibraryApi();
    api.total = 80;
    const router = getRouter();
    const shared = {
      grouping: { facets: ["author"] },
      open: { "author/ovid": 2 },
      pagination: { page: 1, size: 25 },
    };

    await renderRoute(router, link(shared));

    await expect(
      screen.findByRole("link", { name: "Liber I" }),
    ).resolves.toBeDefined();
    expect(api.textRequests[0]?.query).toMatchObject({
      pagination: { page: 2, size: 25 },
      path: ["author/ovid"],
    });

    await pickLayout("Table");
    await expect(screen.findByRole("table")).resolves.toBeDefined();

    act(() => {
      router.history.back();
    });

    await waitFor(() => {
      expect(screen.queryByRole("table")).toBeNull();
    });
    expect({ ...router.state.location.search }).toStrictEqual(shared);
    await settleGraphqlMockServer();
  });

  it("opens the Reader from a text", async () => {
    const api = serveLibraryApi();
    const slugs: string[] = [];
    graphqlMockServer.use(
      lexicoApi.query(TextReaderDocument, ({ variables }) => {
        slugs.push(variables.slug);

        return HttpResponse.json({ data: { text: null } });
      }),
    );
    const router = getRouter();
    await renderRoute(router, link({ grouping: { facets: [] } }));

    fireEvent.click(await screen.findByRole("link", { name: "Liber I" }));

    await waitFor(() => {
      expect(slugs).toStrictEqual([api.texts[0]?.slug]);
    });
    expect(router.state.location.pathname).toContain("/texts/");
  });

  it("says the library did not answer, and reads again on request", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const api = serveLibraryApi();
    api.fail("connect ECONNREFUSED", "INTERNAL_SERVER_ERROR");
    await renderRoute(getRetryingRouter(), "/library");

    await expect(
      screen.findByText(/^The library could not answer/u),
    ).resolves.toBeDefined();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await expect(
      screen.findByRole("button", { name: /^Ovid /u }),
    ).resolves.toBeDefined();
    vi.restoreAllMocks();
  });

  it("is linked to from the sidebar", async () => {
    serveLibraryApi();
    const router = getRouter();
    await renderRoute(router, "/history");

    fireEvent.click(await screen.findByRole("link", { name: "Library" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/library");
    });
    await expect(
      screen.findByRole("button", { name: /^Ovid /u }),
    ).resolves.toBeDefined();
  });
});
