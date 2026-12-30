/* cspell:words rosarum */

import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import {
  DICTIONARY_ATTRIBUTES,
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../testing/dictionary-api";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { DictionaryPage } from "./dictionary-page";
import { toQueryCatalog } from "./dictionary-page.utilities";

import type { QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

const CATALOG = toQueryCatalog(DICTIONARY_ATTRIBUTES);

/** The table's column headers. */
function headers(): string[] {
  return screen.getAllByRole("columnheader").map((cell) => cell.textContent);
}

/** The page over a query it keeps, as the route keeps it in the link. */
function Page(properties: Readonly<{ initial: QueryState }>): ReactNode {
  const [value, setValue] = useState(properties.initial);

  return (
    <DictionaryPage
      catalog={CATALOG}
      onChange={setValue}
      value={value}
    />
  );
}

/** Presses the heading that starts with a name. */
async function press(name: string): Promise<void> {
  fireEvent.click(
    await screen.findByRole("button", { name: new RegExp(`^${name} `, "u") }),
  );
}

/** Draws the page over a query, the layout a table unless named. */
function renderPage(state: Partial<QueryState> = {}): void {
  render(<Page initial={{ display: [], layout: "table", ...state }} />, {
    wrapper: RouterWrapper,
  });
}

/** Types into the search box and presses Enter. */
function search(text: string): void {
  const box = screen.getByRole("searchbox");

  fireEvent.change(box, { target: { value: text } });
  fireEvent.keyDown(box, { key: "Enter" });
}

/** A strip of the query bar. */
function strip(name: string): HTMLElement {
  return screen.getByRole("group", { name });
}

describe(DictionaryPage, () => {
  it("applies its class name", async () => {
    serveDictionaryApi();

    render(
      <DictionaryPage
        catalog={CATALOG}
        className="dictionary-page"
        onChange={vi.fn<(next: QueryState) => void>()}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("dictionary-page").className).toBe(
      "dictionary-page",
    );

    await settleGraphqlMockServer();
  });

  it("draws each strip's icon", () => {
    serveDictionaryApi();
    renderPage();

    for (const drawn of screen.getAllByTestId("query-strip")) {
      expect(
        within(drawn).getAllByRole("button")[0]?.querySelector("svg"),
      ).not.toBeNull();
    }
  });

  it("draws a table of the selected parts, as the card says them", async () => {
    const api = serveDictionaryApi();
    renderPage();

    await screen.findByRole("rowheader", { name: /rosa/u });

    expect(headers()).toStrictEqual([
      "Lemma",
      "Principal parts",
      "Translations",
      "Inflection",
    ]);
    expect(screen.getByRole("rowheader").textContent).toContain("noun");
    expect(screen.getByRole("cell", { name: "rosa, rosae" })).toBeDefined();
    expect(screen.getByText("rosa means")).toBeDefined();
    expect(
      screen.getByRole("cell", { name: "first declension, feminine" }),
    ).toBeDefined();
    expect(api.lemmaRequests[0]?.query.selecting).toStrictEqual({
      attributes: ["principal-parts", "translations", "inflection"],
    });
    expect(api.lemmaRequests[0]?.query).not.toHaveProperty("sorting");
  });

  it("draws the other parts when selected, and asks for them", async () => {
    const api = serveDictionaryApi();
    const attributes = [
      "frequency",
      "etymology",
      "pronunciation",
      "inflected-forms",
    ];
    renderPage({ selecting: { attributes } });

    await screen.findByRole("rowheader", { name: /rosa/u });

    expect(headers()).toStrictEqual([
      "Lemma",
      "Frequency",
      "Etymology",
      "Pronunciation",
      "Forms",
    ]);
    expect(screen.getByRole("cell", { name: "1,234" })).toBeDefined();
    expect(screen.getByText("rosa comes from somewhere")).toBeDefined();
    // Forms are read as a table opens, so no page waits for them.
    expect(api.lemmaRequests[0]?.query.selecting).toStrictEqual({
      attributes: ["frequency", "etymology", "pronunciation"],
    });

    fireEvent.click(screen.getByRole("button", { name: /declension/iu }));

    await expect(screen.findByText("rosarum")).resolves.toBeDefined();
  });

  it("draws nothing for a part a lemma lacks", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [
      toLemma("ab", {
        etymology: null,
        frequency: null,
        inflection: null,
        principalParts: { edges: [] },
        pronunciation: null,
        translations: null,
      }),
    ];
    renderPage({
      selecting: {
        attributes: [
          "principal-parts",
          "translations",
          "inflection",
          "frequency",
          "etymology",
          "pronunciation",
        ],
      },
    });

    await screen.findByRole("rowheader", { name: /ab/u });

    expect(
      screen.getAllByRole("cell").map((cell) => cell.textContent),
    ).toStrictEqual(["", "", "", "", "", ""]);
  });

  it("says how a search matched a lemma", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [toLemma("rosa", { match: FUZZY_MATCH })];
    renderPage();

    await screen.findByRole("rowheader", { name: /rosa/u });

    expect(screen.getByTestId("lexeme-match")).toBeDefined();
  });

  it("draws the lemma's card in a list, with the selected parts", async () => {
    serveDictionaryApi();
    renderPage({ layout: "list" });

    const card = await screen.findByTestId("lexeme-card");

    expect(within(card).getByText("rosa, rosae")).toBeDefined();
    expect(within(card).getByText("rosa means")).toBeDefined();
    expect(within(card).queryByText("Etymology")).toBeNull();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("opens a group to its lemmas, sending the path", async () => {
    const api = serveDictionaryApi();
    renderPage({ grouping: { facets: ["part-of-speech"] } });

    await press("Noun");

    await expect(
      screen.findByRole("rowheader", { name: /rosa/u }),
    ).resolves.toBeDefined();
    expect(api.lemmaRequests.at(-1)?.query).toMatchObject({
      grouping: { facets: ["part-of-speech"] },
      path: ["part-of-speech/noun"],
    });
  });

  it("nests three levels", async () => {
    const api = serveDictionaryApi();
    const facets = ["part-of-speech", "gender", "first-letter"];
    renderPage({ grouping: { facets }, layout: "list" });

    await press("Noun");
    await press("Feminine");
    await press("R");

    await expect(screen.findByTestId("lexeme-card")).resolves.toBeDefined();
    expect(api.facetRequests.at(-1)?.query.path).toStrictEqual([
      "part-of-speech/noun",
      "gender/feminine",
    ]);
    expect(api.lemmaRequests.at(-1)?.query.path).toStrictEqual([
      "part-of-speech/noun",
      "gender/feminine",
      "first-letter/r",
    ]);
  });

  it("writes a search as every way it looks, any of which may match, and offers relevance", async () => {
    const api = serveDictionaryApi();
    renderPage();
    await screen.findByRole("rowheader", { name: /rosa/u });

    search("rosa");

    await waitFor(() => {
      expect(api.lemmaRequests.at(-1)?.query.filtering).toStrictEqual({
        root: {
          and: [
            {
              or: [
                ["lemma", "STARTS_WITH"],
                ["translation", "CONTAINS"],
                ["forms", "IS"],
                ["text", "SIMILAR_TO"],
              ].map(([field, operator]) => ({
                condition: { field, operator, values: ["rosa"] },
              })),
            },
          ],
        },
      });
    });
    expect(
      within(strip("Filter")).getByRole("button", { name: "Any text" }),
    ).toBeDefined();
    expect(
      within(strip("Sort")).getByRole("button", {
        name: "Sorted by Relevance, descending",
      }),
    ).toBeDefined();

    await settleGraphqlMockServer();
  });

  it("offers frequency and relevance once each in the Sort menu", async () => {
    serveDictionaryApi();
    renderPage({
      filtering: {
        rules: [{ field: "text", operator: "MATCHES", values: ["rosa"] }],
      },
    });

    fireEvent.click(
      within(strip("Sort")).getByRole("button", { name: "Sort" }),
    );

    for (const [root, sorts] of [
      ["Word", ["Frequency"]],
      ["Text", ["Lemma"]],
      ["Results", ["Relevance", "Count"]],
    ] as const) {
      fireEvent.click(
        await screen.findByRole("treeitem", { name: new RegExp(`^${root}`) }),
      );

      for (const name of sorts) {
        expect(
          screen.getAllByRole("treeitem", { name: new RegExp(`^${name}`) }),
        ).toHaveLength(1);
      }
    }

    await settleGraphqlMockServer();
  });

  it("changes the columns and what is asked with the selection", async () => {
    const api = serveDictionaryApi();
    renderPage();
    await screen.findByRole("rowheader", { name: /rosa/u });

    fireEvent.click(
      within(strip("Select")).getByRole("button", { name: "Select" }),
    );
    fireEvent.click(
      await screen.findByRole("treeitem", { name: /^Etymology/u }),
    );

    await waitFor(() => {
      expect(api.lemmaRequests.at(-1)?.query.selecting?.attributes).toContain(
        "etymology",
      );
    });
    await expect(
      screen.findByText("rosa comes from somewhere"),
    ).resolves.toBeDefined();
    expect(headers()).toContain("Etymology");
  });

  it("never lets an older answer replace a newer one", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [toLemma("older")];
    const release = api.hold();
    renderPage();
    await waitFor(() => {
      expect(api.lemmaRequests).toHaveLength(1);
    });

    api.lemmas = [toLemma("newer")];
    search("newer");
    await screen.findByRole("rowheader", { name: /newer/u });
    release();
    await settleGraphqlMockServer();

    expect(screen.getByRole("rowheader").textContent).toContain("newer");
  });

  it("says the API failed, and reads again on retry", async () => {
    const api = serveDictionaryApi();
    api.fail("The API is down.", "INTERNAL_SERVER_ERROR");
    renderPage();

    await expect(
      screen.findByText(/^The dictionary could not answer/u),
    ).resolves.toBeDefined();
    expect(screen.getByTestId("query-bar")).toBeDefined();
    expect(screen.queryByRole("link", { name: /defaults/u })).toBeNull();

    api.recover();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await expect(
      screen.findByRole("rowheader", { name: /rosa/u }),
    ).resolves.toBeDefined();
  });

  it("says when nothing is found, the filters still in view", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [];
    renderPage({
      filtering: {
        rules: [{ field: "gender", operator: "IS", values: ["feminine"] }],
      },
    });

    await expect(screen.findByText("No results")).resolves.toBeDefined();
    expect(within(strip("Filter")).getByText("Feminine")).toBeDefined();
  });

  it("finds the words without a conjugation by no value, and no Other", async () => {
    const api = serveDictionaryApi();
    renderPage();
    await screen.findByRole("rowheader", { name: /rosa/u });

    fireEvent.click(
      within(strip("Filter")).getByRole("button", { name: "Filter" }),
    );
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Inflect/u }));
    fireEvent.click(
      await screen.findByRole("treeitem", { name: /^Conjugation/u }),
    );

    expect(screen.queryByRole("treeitem", { name: /^Other/u })).toBeNull();

    const row = screen.getByRole("treeitem", { name: /^Conjugation/u });
    fireEvent.click(row.querySelector('[data-slot="attribute-box"]') ?? row);
    fireEvent.click(
      await within(strip("Filter")).findByRole("button", { name: "any value" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitemradio", { name: "no value" }),
    );

    await waitFor(() => {
      expect(api.lemmaRequests.at(-1)?.query.filtering).toStrictEqual({
        root: {
          and: [
            {
              not: {
                condition: {
                  field: "conjugation",
                  operator: "ANY",
                  values: [],
                },
              },
            },
          ],
        },
      });
    });
    await settleGraphqlMockServer();
  });

  it("keeps the search box on the parts left when one is removed", async () => {
    const api = serveDictionaryApi();
    renderPage();
    await screen.findByRole("rowheader", { name: /rosa/u });
    search("rosa");

    fireEvent.click(
      await within(strip("Filter")).findByRole("button", { name: "Lemma" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(
        JSON.stringify(api.lemmaRequests.at(-1)?.query.filtering),
      ).not.toContain('"lemma"');
    });
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("rosa");
    expect(
      within(strip("Filter")).getByRole("button", { name: "Any text" }),
    ).toBeDefined();
    await settleGraphqlMockServer();
  });

  it("groups and sorts by a root", async () => {
    const api = serveDictionaryApi();
    renderPage({
      grouping: { facets: ["inflections"] },
      sorting: { facets: [{ field: "word", order: "DESCENDING" }] },
    });

    await press("First-conjugation");
    await press("Feminine");

    await expect(
      screen.findByRole("rowheader", { name: /rosa/u }),
    ).resolves.toBeDefined();
    expect(api.lemmaRequests.at(-1)?.query).toMatchObject({
      grouping: { facets: ["inflections"] },
      path: ["conjugation/first-conjugation", "gender/feminine"],
      sorting: { facets: [{ field: "word", order: "DESCENDING" }] },
    });
  });

  it.each<[string, Partial<QueryState>]>([
    ["the link", { grouping: { facets: ["mood"] } }],
    ["the API", {}],
  ])(
    "offers the way back for a slug %s does not know",
    async (source, state) => {
      const api = serveDictionaryApi();
      if (source === "the API") api.fail("No sort is named x.", "NOT_FOUND");
      renderPage(state);

      await expect(
        screen.findByRole("link", { name: "Back to the defaults" }),
      ).resolves.toBeDefined();
      await settleGraphqlMockServer();
    },
  );
});
