import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { screen } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { serveDictionaryApi } from "../../testing/dictionary-api";
import { getRouter } from "../router";

import { Route } from "./index";

/** What is drawn at a path before the browser takes over, as the shell is. */
async function drawBeforeBrowser(path: string): Promise<string> {
  const router = getRouter();
  router.update({
    ...router.options,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();

  return renderToString(createElement(RouterProvider, { router }));
}

describe("index", () => {
  it("renders its page", async () => {
    serveDictionaryApi();
    await renderRoute(getRouter(), "/");

    await expect(
      screen.findByRole("heading", { level: 1 }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/");
    await settleGraphqlMockServer();
  });

  it("opens the dictionary", async () => {
    serveDictionaryApi();
    const router = getRouter();
    await renderRoute(router, "/");

    await screen.findByRole("heading", { level: 1, name: "Dictionary" });

    expect(router.state.location.pathname).toBe("/dictionary");
    expect({ ...router.state.location.search }).toStrictEqual({});
    await settleGraphqlMockServer();
  });

  // The browser hydrates one shell at every path, so it may show nothing of one.
  it("draws the same shell, with a spinner alone, at any path", async () => {
    serveDictionaryApi();
    const drawn = await Promise.all(
      ["/dictionary", "/history", "/no/such/page"].map(async (path) =>
        drawBeforeBrowser(path),
      ),
    );

    expect(drawn[0]).toContain('aria-label="Loading"');
    expect(drawn[0]).not.toContain("Latin Dictionary");
    expect(new Set(drawn).size).toBe(1);
    await settleGraphqlMockServer();
  });
});
