/* cspell:words rosae rosarum */

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";
import { matchMediaStandIn } from "@codebase/testing/react";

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

/** Every part a lemma can be selected to show. */
const EVERY_PART = [
  "etymology",
  "pronunciation",
  "inflected-forms",
  "translations",
  "principal-parts",
  "inflection",
  "frequency",
];

/** The caret of a lemma's row, once drawn. */
async function findCaret(name = "rosa, noun"): Promise<HTMLElement> {
  return screen.findByRole("button", { name: `Details of ${name}` });
}

/** The table's column headers. */
function headers(): string[] {
  return screen.getAllByRole("columnheader").map((cell) => cell.textContent);
}

/** The labels of the sections drawn inside an element. */
function labels(element: HTMLElement): string[] {
  return within(element)
    .getAllByTestId("lexeme-section")
    .map((section) => within(section).getByRole("button").textContent);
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
  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it("draws a table of one line a lemma, headed as its card is", async () => {
    const api = serveDictionaryApi();
    renderPage();

    const row = await screen.findByRole("rowheader");

    expect(headers()).toStrictEqual(["Lemma", "Translations", "Details"]);
    expect(within(row).getByText("rosa, rosae")).toBeDefined();
    expect(
      within(row).getByText("noun, first declension, feminine"),
    ).toBeDefined();
    expect(screen.getByRole("cell", { name: "rosa means" })).toBeDefined();
    expect(screen.queryByTestId("lexeme-section")).toBeNull();
    expect(api.lemmaRequests[0]?.query.selecting).toStrictEqual({
      attributes: ["principal-parts", "translations", "inflection"],
    });
    expect(api.lemmaRequests[0]?.query).not.toHaveProperty("sorting");
  });

  it("gives frequency a column, and asks for the parts without one", async () => {
    const api = serveDictionaryApi();
    renderPage({
      selecting: {
        attributes: [
          "frequency",
          "etymology",
          "pronunciation",
          "inflected-forms",
        ],
      },
    });

    await screen.findByRole("rowheader", { name: "rosa noun" });

    expect(headers()).toStrictEqual(["Lemma", "Frequency", "Details"]);
    expect(screen.getByRole("cell", { name: "1,234" })).toBeDefined();
    // Forms are read as a table opens, so no page waits for them.
    expect(api.lemmaRequests[0]?.query.selecting).toStrictEqual({
      attributes: ["frequency", "etymology", "pronunciation"],
    });
  });

  it("draws the cells in the selection's order, empty for a part a lemma does not have", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [
      toLemma("rosa", {
        translations: {
          edges: [{ node: { data: "rose" } }, { node: { data: "rose bush" } }],
        },
      }),
      toLemma("ab", { frequency: null, translations: null }),
    ];
    renderPage({ selecting: { attributes: ["frequency", "translations"] } });
    await screen.findAllByRole("rowheader");

    expect(headers()).toStrictEqual([
      "Lemma",
      "Frequency",
      "Translations",
      "Details",
    ]);
    expect(
      screen.getAllByRole("cell").map((cell) => cell.textContent),
    ).toStrictEqual(["1,234", "rose; rose bush", "", "", "", ""]);
  });

  it("moves the translations into the open row's section, and back", async () => {
    serveDictionaryApi();
    renderPage();
    fireEvent.click(await findCaret());

    expect(labels(screen.getByRole("table"))).toStrictEqual(["Translations"]);
    expect(screen.getAllByText("rosa means")).toHaveLength(1);
    expect(screen.queryByRole("cell", { name: "rosa means" })).toBeNull();

    fireEvent.click(await findCaret());

    expect(screen.queryByTestId("lexeme-section")).toBeNull();
    expect(screen.getByRole("cell", { name: "rosa means" })).toBeDefined();
  });

  it.each([
    [EVERY_PART],
    [["pronunciation", "translations"]],
    [["etymology", "inflected-forms", "frequency"]],
  ])("opens a row into its card's sections for %j", async (attributes) => {
    serveDictionaryApi();
    renderPage({ layout: "list", selecting: { attributes } });
    const ofCard = labels(await screen.findByTestId("lexeme-card"));
    cleanup();

    renderPage({ selecting: { attributes } });
    fireEvent.click(await findCaret());

    expect(labels(screen.getByRole("table"))).toStrictEqual(ofCard);
  });

  it("gives a caret only to a lemma with a selected section to show", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [toLemma("ab", { translations: null })];
    renderPage();
    await screen.findByRole("rowheader");

    expect(screen.queryByRole("button", { name: /^Details of/u })).toBeNull();

    fireEvent.click(
      within(strip("Select")).getByRole("button", { name: "Select" }),
    );
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Text/u }));
    fireEvent.click(
      await screen.findByRole("treeitem", { name: /^Etymology/u }),
    );

    await expect(findCaret("ab, noun")).resolves.toBeDefined();
  });

  it("reads a lemma's forms only once their section is opened", async () => {
    const api = serveDictionaryApi();
    const request = vi.spyOn(globalThis, "fetch");
    renderPage({ selecting: { attributes: ["inflected-forms"] } });
    fireEvent.click(await findCaret());
    await settleGraphqlMockServer();

    expect(api.lemmaRequests).toHaveLength(1);
    expect(request).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "declension" }));

    await expect(screen.findByText("rosarum")).resolves.toBeDefined();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("ends a row with how a search matched, which does not open it", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [toLemma("rosa", { match: FUZZY_MATCH })];
    renderPage();
    const caret = await findCaret();

    fireEvent.click(
      within(screen.getByTestId("lexeme-match")).getByRole("button", {
        name: "Latin match",
      }),
    );

    expect(caret.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByTestId("lexeme-section")).toBeNull();
  });

  it("moves translations under the heading on a phone, keeping an open row open", async () => {
    const listeners = new Set<() => void>();
    vi.spyOn(globalThis, "matchMedia").mockImplementation((query) =>
      Object.assign(matchMediaStandIn(query), {
        addEventListener: (_: string, listener: () => void) => {
          listeners.add(listener);
        },
      }),
    );
    const api = serveDictionaryApi();
    api.lemmas = [toLemma("rosa"), toLemma("mensa")];
    renderPage();
    const caret = await findCaret();
    fireEvent.click(caret);

    vi.spyOn(globalThis, "innerWidth", "get").mockReturnValue(390);
    act(() => {
      for (const listener of listeners) listener();
    });

    expect(headers()).toStrictEqual(["Lemma", "Details"]);
    expect(caret.getAttribute("aria-expanded")).toBe("true");
    expect(labels(screen.getByRole("table"))).toStrictEqual(["Translations"]);

    const [open, closed] = screen.getAllByRole("rowheader");

    expect(open?.textContent).not.toContain("rosa means");
    expect(closed?.textContent).toContain("mensa means");
    expect(screen.queryByRole("cell", { name: "mensa means" })).toBeNull();
  });

  it("leaves translations out of a phone's rows when they are not selected", async () => {
    vi.spyOn(globalThis, "innerWidth", "get").mockReturnValue(390);
    serveDictionaryApi();
    renderPage({ selecting: { attributes: ["etymology"] } });

    const row = await screen.findByRole("rowheader");

    expect(row.textContent).toBe("rosa noun");
  });

  it.each([
    ["alone", {}],
    ["grouped", { grouping: { facets: ["part-of-speech"] } }],
  ])("lines every row up with its headers, %s", async (_, state) => {
    serveDictionaryApi();
    renderPage({ ...state, selecting: { attributes: EVERY_PART } });
    if ("grouping" in state) await press("Noun");
    fireEvent.click(await findCaret());

    const rows = screen.getAllByRole<HTMLTableRowElement>("row");
    const names = [...(rows[0]?.cells ?? [])].map((cell) => cell.textContent);
    const row = screen.getByRole("rowheader").closest("tr");

    expect(names.slice(-4)).toStrictEqual([
      "Lemma",
      "Translations",
      "Frequency",
      "Details",
    ]);
    expect(row?.cells[names.indexOf("Lemma")]?.scope).toBe("row");
    expect(row?.cells[names.indexOf("Frequency")]?.textContent).toBe("1,234");

    for (const { cells } of rows) {
      const width = [...cells].reduce((sum, cell) => sum + cell.colSpan, 0);

      expect(width).toBe(names.length);
    }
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

  it("draws no translations section on the card of a lemma without any", async () => {
    const api = serveDictionaryApi();
    api.lemmas = [toLemma("rosa", { translations: null })];
    renderPage({ layout: "list", selecting: { attributes: ["translations"] } });

    const card = await screen.findByTestId("lexeme-card");

    expect(within(card).queryByText("Translations")).toBeNull();
    expect(within(card).queryByText("rosa, rosae")).toBeNull();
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

  it("changes what a row opens into and what is asked with the selection", async () => {
    const api = serveDictionaryApi();
    renderPage();
    await screen.findByRole("rowheader", { name: /rosa/u });

    fireEvent.click(
      within(strip("Select")).getByRole("button", { name: "Select" }),
    );
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Text/u }));
    fireEvent.click(
      await screen.findByRole("treeitem", { name: /^Etymology/u }),
    );

    await waitFor(() => {
      expect(api.lemmaRequests.at(-1)?.query.selecting?.attributes).toContain(
        "etymology",
      );
    });
    fireEvent.click(await findCaret());

    await waitFor(() => {
      expect(labels(screen.getByRole("table"))).toStrictEqual([
        "Translations",
        "Etymology",
      ]);
    });
    expect(headers()).toStrictEqual(["Lemma", "Translations", "Details"]);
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
