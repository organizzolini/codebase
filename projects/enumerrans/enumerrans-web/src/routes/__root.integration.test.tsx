import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { serveNumbersApi } from "../../testing/api/numbers-api";
import { getRouter } from "../router";

/** The body drawn at a path before the browser takes over, as the shell is. */
async function drawBeforeBrowser(path: string): Promise<string> {
  const router = getRouter();
  router.update({
    ...router.options,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();

  const html = renderToString(createElement(RouterProvider, { router }));

  return html.slice(html.indexOf("<body"));
}

describe("__root", () => {
  // The browser hydrates one shell at every path, so it may show nothing of one.
  it("draws the same shell at any path", async () => {
    serveNumbersApi();
    const drawn = await Promise.all(
      ["/", "/numbers/6", "/no/such/page"].map(async (path) =>
        drawBeforeBrowser(path),
      ),
    );

    expect(drawn[0]).toMatch(/^<body/u);
    expect(new Set(drawn).size).toBe(1);
  });
});
