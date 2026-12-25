import { cleanup, fireEvent, screen } from "@testing-library/react";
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

describe("the meanders route", () => {
  it("names the page", () => {
    expect(Route.options.head).toBeDefined();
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
});
