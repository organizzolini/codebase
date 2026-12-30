import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";
import { renderRoute } from "@codebase/testing/react";

import {
  DICTIONARY_ATTRIBUTES,
  serveDictionaryApi,
} from "../../../testing/dictionary-api";
import { ConditionOperator } from "../../graphql/generated/operations";
import { getRouter } from "../../router";

import { Route } from "./route";

/** What another API would say of some attributes, by slug. */
const CHANGES: Partial<
  Record<string, Partial<(typeof DICTIONARY_ATTRIBUTES.attributes)[number]>>
> = {
  etymology: { isSelectingDefault: true, name: "Origin" },
  forms: { searchOperator: ConditionOperator.Contains },
  frequency: { isSortingDefault: true },
  inflection: { isSelectingDefault: false },
  lemma: { isSortingDefault: false, searchOperator: null },
};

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

  it("follows the attributes' default columns, sort and search fields", async () => {
    const api = serveDictionaryApi();
    const rows = DICTIONARY_ATTRIBUTES.attributes.map((attribute) => ({
      ...attribute,
      ...CHANGES[attribute.slug],
    }));
    // Translations before principal parts, as another API may order them.
    rows.sort(
      (a, b) =>
        Number(b.slug === "translations") - Number(a.slug === "translations"),
    );
    api.attributes = rows;

    await renderRoute(getRouter(), "/search?query=amo");
    await screen.findByRole("rowheader", { name: /rosa/u });

    expect(
      screen.getAllByRole("columnheader").map((cell) => cell.textContent),
    ).toStrictEqual(["Lemma", "Translations", "Details"]);
    expect(api.lemmaRequests[0]?.query.selecting).toStrictEqual({
      attributes: ["translations", "principal-parts", "etymology"],
    });
    expect(
      screen.getByRole("button", { name: "Sorted by Relevance, descending" }),
    ).toBeDefined();
    expect(
      api.lemmaRequests[0]?.query.filtering?.root.and?.[0]?.or?.map(
        ({ condition }) => `${condition?.field} ${condition?.operator}`,
      ),
    ).toStrictEqual([
      "translation CONTAINS",
      "forms CONTAINS",
      "text SIMILAR_TO",
    ]);
    await settleGraphqlMockServer();
  });

  it("sorts by the attributes' default when nothing is searched", async () => {
    const api = serveDictionaryApi();
    api.attributes = DICTIONARY_ATTRIBUTES.attributes.map((attribute) => ({
      ...attribute,
      ...CHANGES[attribute.slug],
    }));

    await renderRoute(getRouter(), "/search");

    await expect(
      screen.findByRole("button", { name: "Sorted by Frequency, ascending" }),
    ).resolves.toBeDefined();
    await settleGraphqlMockServer();
  });

  it("is left out of the browser's history", async () => {
    serveDictionaryApi();
    const router = getRouter();
    await renderRoute(router, "/history");

    act(() => {
      void router.navigate({ search: { query: "amo" }, to: "/search" });
    });
    await screen.findByRole("searchbox");
    act(() => {
      router.history.back();
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/history");
    });
    await settleGraphqlMockServer();
  });

  it("says the dictionary is unavailable, and searches on retry", async () => {
    const api = serveDictionaryApi();
    api.fail("The API is down.", "INTERNAL_SERVER_ERROR");
    const router = getRouter();
    const { queryClient } = router.options.context;
    queryClient.setDefaultOptions({
      queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 },
    });

    await renderRoute(router, "/search?query=amo");

    await expect(
      screen.findByText("The dictionary is unavailable right now."),
    ).resolves.toBeDefined();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await expect(screen.findByRole("searchbox")).resolves.toHaveProperty(
      "value",
      "amo",
    );
    await settleGraphqlMockServer();
  });
});
