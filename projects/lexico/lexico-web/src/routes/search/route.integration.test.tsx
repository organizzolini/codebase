import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import { serveDictionaryApi } from "../../../testing/dictionary-api";
import { getRouter } from "../../router";

import { Route } from "./route";

describe("route", () => {
  it("renders its page", async () => {
    serveDictionaryApi();
    await renderRoute(getRouter(), "/search");

    await expect(
      screen.findByRole("heading", { level: 1 }),
    ).resolves.toBeDefined();
    expect(Route.fullPath).toBe("/search");
    await settleGraphqlMockServer();
  });

  it.each([
    ["a search", "/search?query=amo", "amo"],
    ["a search the router reads as a number", "/search?query=12", "12"],
    ["no search", "/search", ""],
    ["a blank search", "/search?query=%20", ""],
  ])("opens the dictionary with %s", async (_, link, text) => {
    const api = serveDictionaryApi();
    const router = getRouter();

    await renderRoute(router, link);

    await expect(screen.findByRole("searchbox")).resolves.toHaveProperty(
      "value",
      text,
    );
    await screen.findByRole("rowheader", { name: /rosa/u });

    expect(router.state.location.pathname).toBe("/dictionary");
    expect(router.state.matches.at(-1)?.meta?.[0]).toStrictEqual({
      title: text === "" ? "Lexico - Dictionary" : `Lexico - Search: ${text}`,
    });
    expect(router.state.location.search).not.toHaveProperty("query");
    expect(api.lemmaRequests[0]?.query.filtering?.root.and ?? []).toHaveLength(
      text === "" ? 0 : 1,
    );
    await settleGraphqlMockServer();
  });
});
