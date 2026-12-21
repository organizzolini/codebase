import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderRoute } from "@codebase/testing/react";

import { serveNumbersApi } from "../../testing/api/numbers-api";
import { renderNumbersRoute } from "../../testing/render-route";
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
});
