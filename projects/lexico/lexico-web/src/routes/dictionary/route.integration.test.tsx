/* cspell:words rosae */

import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import { settleGraphqlMockServer } from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { serveDictionaryApi, toLemma } from "../../../testing/dictionary-api";
import {
  readCatalog,
  toSearchQuery,
} from "../../components/dictionary-page/dictionary-page.utilities";
import { getRouter } from "../../router";

import { Route } from "./route";

/** A search, two open groups, and a page of each. */
const SHARED = {
  filtering: {
    rules: [
      {
        either: "search",
        field: "text",
        operator: "SIMILAR_TO",
        values: ["rosa"],
      },
    ],
  },
  grouping: { levels: ["part-of-speech"] },
  open: { "part-of-speech/noun": 2, "part-of-speech/verb": 2 },
  pagination: { page: 1, size: 25 },
};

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

  return `/dictionary?${parameters.join("&")}`;
}

/** Picks the list in the Layout strip. */
async function pickLayout(name: string): Promise<void> {
  fireEvent.click(
    await screen.findByRole("button", { expanded: false, name: /^Layout/u }),
  );
  fireEvent.click(await screen.findByRole("treeitem", { name }));
}

/** The router of one server request, its link read. */
async function readOnServer(
  href: string,
): Promise<ReturnType<typeof getRouter>> {
  vi.stubEnv("SSR", true);
  const router = getRouter();
  router.update({
    ...router.options,
    history: createMemoryHistory({ initialEntries: [href] }),
  });
  await router.load();

  return router;
}

/** The path and page of each read of rows. */
function rowReads(api: ReturnType<typeof serveDictionaryApi>): string[] {
  return api.lemmaRequests.map(
    ({ query }) => `${String(query.path)} page ${query.pagination.page}`,
  );
}

/** A strip of the query bar. */
function strip(name: string): HTMLElement {
  return screen.getByRole("group", { name });
}

describe("route", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("renders its page", async () => {
    serveDictionaryApi();
    await renderRoute(getRouter(), "/dictionary");

    await expect(
      screen.findByRole("heading", { level: 1 }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/dictionary");
  });

  it("gives each server request a query client of its own", () => {
    // The server calls `getRouter` once per request.
    const { queryClient } = getRouter().options.context;

    expect(queryClient).toBeInstanceOf(QueryClient);
    expect(getRouter().options.context.queryClient).not.toBe(queryClient);
  });

  it("shows the lemmas, under a title and a description", async () => {
    serveDictionaryApi();
    const router = getRouter();

    await renderRoute(router, "/dictionary");

    await expect(
      screen.findByRole("rowheader", { name: /rosa/u }),
    ).resolves.toBeDefined();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Dictionary",
    );
    expect(router.state.matches.at(-1)?.meta).toStrictEqual([
      { title: "Lexico - Dictionary" },
      {
        content: expect.stringContaining("Latin") as string,
        name: "description",
      },
    ]);
  });

  it("writes a strip's change into the link, and Back undoes it", async () => {
    serveDictionaryApi();
    const router = getRouter();
    await renderRoute(router, "/dictionary");
    await screen.findByRole("table");

    await pickLayout("List");

    await expect(screen.findByTestId("lexeme-card")).resolves.toBeDefined();
    expect({ ...router.state.location.search }).toStrictEqual({
      layout: "list",
    });

    act(() => {
      router.history.back();
    });

    await expect(screen.findByRole("table")).resolves.toBeDefined();
    expect({ ...router.state.location.search }).toStrictEqual({});
    await settleGraphqlMockServer();
  });

  it("opens a shared link as it was, reading it once", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [toLemma("rosa")];
    const router = getRouter();

    await renderRoute(router, link(SHARED));

    // Each heading's rows are drawn as their own answer arrives.
    await waitFor(() => {
      expect(screen.getAllByRole("rowheader")).toHaveLength(2);
    });
    await settleGraphqlMockServer();

    // Read at once, so in either order.
    expect(rowReads(api)).toHaveLength(2);
    expect(rowReads(api)).toStrictEqual(
      expect.arrayContaining([
        "part-of-speech/noun page 2",
        "part-of-speech/verb page 2",
      ]),
    );
    expect(api.levelRequests).toHaveLength(1);
    expect(screen.getByRole("searchbox")).toHaveProperty("value", "rosa");
  });

  it("draws a shared link's open groups in the server's HTML", async () => {
    const api = serveDictionaryApi();
    vi.stubEnv("SSR", true);
    const router = getRouter();
    await renderRoute(router, "/history");
    await act(async () => {
      await router.navigate({ href: link(SHARED) });
    });
    const reads = api.lemmaRequests.length;

    const html = renderToString(createElement(RouterProvider, { router }));

    expect(html).toContain("rosa, rosae");
    expect(html).toContain("Verb");
    expect(html.match(/scope="row"/gu)).toHaveLength(2);
    // The total, on the first drawing.
    expect(html).toContain("1 to 2 of 2");
    expect(api.lemmaRequests).toHaveLength(reads);
    await settleGraphqlMockServer();
  });

  it("asks in the browser for nothing the server read", async () => {
    serveDictionaryApi();
    const server = await readOnServer(link(SHARED));
    const sent = await server.options.dehydrate?.();
    const request = vi.spyOn(globalThis, "fetch");
    vi.stubEnv("SSR", false);
    const browser = getRouter();

    await browser.options.hydrate?.(structuredClone(sent ?? {}));
    await renderRoute(browser, link(SHARED));

    await waitFor(() => {
      expect(screen.getAllByRole("rowheader")).toHaveLength(2);
    });
    expect(request).not.toHaveBeenCalled();
  });

  it("keeps two requests' reads apart", async () => {
    serveDictionaryApi();
    const [first, second] = await Promise.all(
      ["amo", "rex"].map(async (text) =>
        readOnServer(link({ filtering: toSearchQuery(text).filtering })),
      ),
    );
    const sent = JSON.stringify(await first?.options.dehydrate?.());
    const other = JSON.stringify(await second?.options.dehydrate?.());

    expect(sent).toContain("amo");
    expect(sent).not.toContain("rex");
    expect(other).toContain("rex");
    expect(other).not.toContain("amo");
  });

  it("asks in the browser for what the server could not read, and says why", async () => {
    const api = serveDictionaryApi();
    const server = getRouter();
    await readCatalog(server.options.context.queryClient);
    api.fail("password is hunter2", "NOT_FOUND");
    vi.stubEnv("SSR", true);
    server.update({
      ...server.options,
      history: createMemoryHistory({ initialEntries: ["/dictionary"] }),
    });
    await server.load();

    const html = renderToString(
      createElement(RouterProvider, { router: server }),
    );
    const sent = await server.options.dehydrate?.();

    expect(html).not.toContain("hunter2");
    expect(JSON.stringify(sent)).not.toContain("hunter2");

    vi.stubEnv("SSR", false);
    const browser = getRouter();
    await browser.options.hydrate?.(structuredClone(sent ?? {}));
    await renderRoute(browser, "/dictionary");

    await expect(screen.findByText(/hunter2/u)).resolves.toBeDefined();
    await settleGraphqlMockServer();
  });

  it("keeps each search in the history, a repeat moved to the top", async () => {
    globalThis.localStorage.clear();
    serveDictionaryApi();
    await renderRoute(getRouter(), "/dictionary");
    const box = await screen.findByRole("searchbox");

    for (const text of ["amo", "amor", "AMO"]) {
      fireEvent.change(box, { target: { value: text } });
      fireEvent.submit(box);
      await waitFor(() => {
        expect(strip("Filter").textContent).toContain(text);
      });
    }

    const stored = z
      .array(z.object({ kind: z.string(), query: z.string() }))
      .parse(
        JSON.parse(
          globalThis.localStorage.getItem("lexico-lookup-history") ?? "[]",
        ),
      );

    expect(stored).toStrictEqual([
      { kind: "search", query: "AMO" },
      { kind: "search", query: "amor" },
    ]);

    await settleGraphqlMockServer();
  });

  it("reads only the catalog for a slug it does not know, and offers the way back", async () => {
    const api = serveDictionaryApi();
    const router = getRouter();

    await renderRoute(router, link({ grouping: { levels: ["mood"] } }));
    const back = await screen.findByRole("link", {
      name: "Back to the defaults",
    });

    expect(api.levelRequests).toStrictEqual([]);
    expect(api.lemmaRequests).toStrictEqual([]);

    fireEvent.click(back);

    await expect(
      screen.findByRole("rowheader", { name: /rosa/u }),
    ).resolves.toBeDefined();
  });

  it("says the dictionary is unavailable, and reads again on retry", async () => {
    const api = serveDictionaryApi();
    api.fail("The API is down.", "INTERNAL_SERVER_ERROR");

    await renderRoute(getRetryingRouter(), "/dictionary");

    await expect(
      screen.findByText("The dictionary is unavailable right now."),
    ).resolves.toBeDefined();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await expect(
      screen.findByRole("rowheader", { name: /rosa/u }),
    ).resolves.toBeDefined();
  });

  it("shows that it is loading while the first read is slow", async () => {
    const api = serveDictionaryApi();
    const router = getRouter();
    await renderRoute(router, "/history");
    const release = api.hold();

    act(() => {
      void router.navigate({ href: "/dictionary" });
    });

    await expect(
      screen.findByRole("status", { name: "Loading" }, { timeout: 3000 }),
    ).resolves.toBeDefined();
    expect(
      screen.getByRole("heading", { level: 1 }).closest("section")?.className,
    ).toContain("max-md:pt-10");

    release();

    await expect(
      screen.findByRole("rowheader", { name: /rosa/u }),
    ).resolves.toBeDefined();
  });

  it("shows the strips while the rows are slow, in the browser", async () => {
    const api = serveDictionaryApi();
    vi.stubEnv("SSR", false);
    const router = getRouter();
    await renderRoute(router, "/history");
    const release = api.hold();

    act(() => {
      void router.navigate({ href: "/dictionary" });
    });

    await expect(
      screen.findByRole("group", { name: "Layout" }),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("rowheader")).toBeNull();

    release();

    await expect(
      screen.findByRole("rowheader", { name: /rosa/u }),
    ).resolves.toBeDefined();
  });

  it.each([
    ["page", "/dictionary", false],
    ["error", "/dictionary", true],
  ])("keeps the %s clear of the sidebar's button", async (_, href, isDown) => {
    const api = serveDictionaryApi();
    if (isDown) api.fail("Down.", "INTERNAL_SERVER_ERROR");

    await renderRoute(getRetryingRouter(), href);
    const heading = await screen.findByRole("heading", { level: 1 });

    expect(heading.closest("section")?.className).toContain("max-md:pt-10");
  });

  it("is linked to from the sidebar", async () => {
    serveDictionaryApi();
    const router = getRouter();
    await renderRoute(router, "/history");

    fireEvent.click(await screen.findByRole("link", { name: "Dictionary" }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/dictionary");
    });
    await expect(screen.findByRole("table")).resolves.toBeDefined();
    expect(strip("Layout")).toBeDefined();
  });
});
