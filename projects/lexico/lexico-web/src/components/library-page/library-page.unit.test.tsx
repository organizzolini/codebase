// cspell:ignore Metamorphoses Tullius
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
  LIBRARY_ATTRIBUTES,
  serveLibraryApi,
  toText,
} from "../../../testing/library-api";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { LibraryPage } from "./library-page";
import { toLibraryCatalog, toLibrarySearch } from "./library-page.utilities";

import type { QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

const CATALOG = toLibraryCatalog(LIBRARY_ATTRIBUTES);

/** A grouping by nothing, so that the texts are listed at once. */
const UNGROUPED: Partial<QueryState> = { grouping: { facets: [] } };

/** The page over a query it keeps, as the route keeps it in the link. */
function Page(properties: Readonly<{ initial: QueryState }>): ReactNode {
  const [value, setValue] = useState(properties.initial);

  return (
    <LibraryPage
      catalog={CATALOG}
      onChange={setValue}
      value={value}
    />
  );
}

/** Opens a strip's menu, then each closed branch named, and ticks the last row. */
async function pick(
  name: string,
  branches: readonly string[],
  last: string,
): Promise<void> {
  const opener = within(strip(name)).getByRole("button", { name });
  if (opener.getAttribute("aria-expanded") !== "true") fireEvent.click(opener);

  for (const branch of branches) {
    const row = await screen.findByRole("treeitem", {
      name: startingWith(branch),
    });
    if (row.getAttribute("aria-expanded") !== "true") fireEvent.click(row);
  }

  const row = await screen.findByRole("treeitem", { name: startingWith(last) });
  fireEvent.click(row.querySelector('[data-slot="attribute-box"]') ?? row);
}

/** Presses the heading that starts with a name. */
async function press(name: string): Promise<void> {
  fireEvent.click(
    await screen.findByRole("button", { name: new RegExp(`^${name} `, "u") }),
  );
}

/** Draws the page over a query, the default one unless told otherwise. */
function renderPage(state: Partial<QueryState> = {}): void {
  render(<Page initial={{ display: [], layout: "list", ...state }} />, {
    wrapper: RouterWrapper,
  });
}

/** Matches a name that starts with these words. */
function startingWith(words: string): RegExp {
  return new RegExp(`^${words}(?![a-z])`, "u");
}

/** A strip of the query bar. */
function strip(name: string): HTMLElement {
  return screen.getByRole("group", { name });
}

describe(LibraryPage, () => {
  it("applies its class name", async () => {
    serveLibraryApi();

    render(
      <LibraryPage
        catalog={CATALOG}
        className="library-page"
        onChange={vi.fn<(next: QueryState) => void>()}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("library-page").className).toBe("library-page");

    await settleGraphqlMockServer();
  });

  it("opens as authors, with their full name, era and years", async () => {
    const api = serveLibraryApi();
    renderPage();

    await expect(
      screen.findByRole("button", {
        name: "Cicero Marcus Tullius Cicero · Classical · 106 BCE–43 BCE Texts: 1 Works: 3 1",
      }),
    ).resolves.toBeDefined();
    // Nothing is drawn of what is not known, not even a gap.
    const ovid = screen.getByRole("button", {
      name: "Ovid Texts: 1 Works: 1 1",
    });

    expect(ovid.querySelector(".text-muted-foreground")).toBeNull();
    expect(api.textRequests).toStrictEqual([]);
    expect(api.facetRequests).toStrictEqual([
      {
        metrics: ["texts", "works"],
        query: {
          grouping: { facets: ["author", "work"] },
          pagination: { page: 1, size: 50 },
          selecting: {
            attributes: ["author-full-name", "era", "author-years"],
          },
        },
      },
    ]);
  });

  it.each([
    ["a full name", "author-full-name", "Classical · 106 BCE–43 BCE"],
    ["an era", "era", "Marcus Tullius Cicero · 106 BCE–43 BCE"],
    ["years", "author-years", "Marcus Tullius Cicero · Classical"],
  ])("says what is known of an author without %s", async (_, slug, said) => {
    serveLibraryApi().unknown = slug;
    renderPage();

    await expect(
      screen.findByRole("button", {
        name: `Cicero ${said} Texts: 1 Works: 3 1`,
      }),
    ).resolves.toBeDefined();
  });

  it("opens an author to its works, and a work to its texts", async () => {
    const api = serveLibraryApi();
    renderPage();

    await press("Ovid");
    await press("Metamorphoses");

    await expect(
      screen.findByRole("link", { name: "Liber I" }),
    ).resolves.toBeDefined();
    expect(api.facetRequests.at(-1)?.query.path).toStrictEqual(["author/ovid"]);
    expect(api.textRequests.at(-1)?.query).toMatchObject({
      grouping: { facets: ["author", "work"] },
      path: ["author/ovid", "work/ovid-metamorphoses"],
    });
  });

  it("asks for the grouping chosen after the default one", async () => {
    const api = serveLibraryApi();
    renderPage();
    await screen.findByRole("button", { name: /^Ovid /u });

    await pick("Group", ["Inscription"], "Province");

    await waitFor(() => {
      expect(api.facetRequests.at(-1)?.query.grouping).toStrictEqual({
        facets: ["author", "work", "province"],
      });
    });
    await settleGraphqlMockServer();
  });

  it("lists the texts themselves once the grouping is removed", async () => {
    const api = serveLibraryApi();
    renderPage({ grouping: { facets: ["author"] } });
    await screen.findByRole("button", { name: /^Ovid /u });

    fireEvent.click(
      within(strip("Group")).getByRole("button", { name: "Author" }),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    await expect(
      screen.findByRole("link", { name: "Liber I" }),
    ).resolves.toBeDefined();
    expect(api.textRequests.at(-1)?.query).toMatchObject({
      grouping: { facets: [] },
    });
  });

  it("sends a filter's values", async () => {
    const api = serveLibraryApi();
    renderPage(UNGROUPED);
    await screen.findByRole("link", { name: "Liber I" });

    await pick("Filter", ["Inscription", "Province"], "Roma");

    await waitFor(() => {
      expect(api.textRequests.at(-1)?.query.filtering).toStrictEqual({
        root: {
          and: [
            {
              condition: {
                field: "province",
                operator: "IS",
                values: ["roma"],
              },
            },
          ],
        },
      });
    });
    await settleGraphqlMockServer();
  });

  it("sends a sort by an attribute no heading stands for, or by a metric", async () => {
    const api = serveLibraryApi();
    renderPage();
    await screen.findByRole("button", { name: /^Ovid /u });

    await pick("Sort", ["Author"], "Author years");

    await waitFor(() => {
      expect(api.facetRequests.at(-1)?.query.sorting).toStrictEqual({
        facets: [{ field: "author-years", order: "ASCENDING" }],
      });
    });
    await pick("Sort", ["Results"], "Works");

    await waitFor(() => {
      expect(
        api.facetRequests
          .at(-1)
          ?.query.sorting?.facets.map(({ field }) => field),
      ).toContain("works");
    });
    await settleGraphqlMockServer();
  });

  it("sends a selection, and gives it a column", async () => {
    const api = serveLibraryApi();
    api.texts = [
      toText("Liber I", {
        properties: [{ slug: "word-count", values: ["7000"] }],
      }),
    ];
    renderPage({ ...UNGROUPED, layout: "table" });
    await screen.findByRole("link", { name: "Liber I" });

    await pick("Select", ["Text"], "Word count");

    await expect(
      screen.findByRole("columnheader", { name: "Word count" }),
    ).resolves.toBeDefined();
    await expect(
      screen.findByRole("cell", { name: "7000" }),
    ).resolves.toBeDefined();
    expect(api.textRequests.at(-1)?.query.selecting).toStrictEqual({
      attributes: ["author-full-name", "era", "author-years", "word-count"],
    });
  });

  it.each([
    ["ungrouped", { facets: [] }, 5],
    ["under an author", { facets: ["author"] }, 3],
    ["under an era", { facets: ["era"] }, 4],
  ])(
    "lines a table's rows up with its headers %s",
    async (_, grouping, count) => {
      serveLibraryApi();
      renderPage({
        grouping,
        layout: "table",
        selecting: {
          attributes: ["author-full-name", "era", "province", "word-count"],
        },
      });
      if (grouping.facets.includes("author")) await press("Ovid");
      if (grouping.facets.includes("era")) await press("Classical");
      await screen.findByRole("link", { name: "Liber I" });

      const headers = [
        ...(screen.getAllByRole<HTMLTableRowElement>("row")[0]?.cells ?? []),
      ];

      // A grouping's carets take a column of their own.
      expect(headers).toHaveLength(count + grouping.facets.length);
      expect(
        screen.getByRole("rowheader").closest("tr")?.children,
      ).toHaveLength(headers.length);
    },
  );

  it("searches every field at once, keeping the grouping", async () => {
    const api = serveLibraryApi();
    renderPage();
    await screen.findByRole("button", { name: /^Ovid /u });
    const box = screen.getByRole("searchbox");

    fireEvent.change(box, { target: { value: "cicero" } });
    fireEvent.submit(box);

    await waitFor(() => {
      expect(api.facetRequests.at(-1)?.query).toMatchObject({
        filtering: {
          root: {
            and: [
              {
                condition: {
                  field: "about-any-field",
                  operator: "CONTAINS",
                  values: ["cicero"],
                },
              },
            ],
          },
        },
        grouping: { facets: ["author", "work"] },
      });
    });
    await settleGraphqlMockServer();
  });

  it("sets a search in bold in a heading's name and properties, and in a title", async () => {
    const api = serveLibraryApi();
    api.texts = [
      toText("De Cicerone", {
        matches: [{ end: 9, field: "title", start: 3 }],
      }),
    ];
    renderPage(toLibrarySearch("cicero"));

    const cicero = await screen.findByRole("button", { name: /^Cicero /u });

    // In its name, and in the author's full name.
    expect(
      within(cicero).getAllByText("Cicero", { selector: "strong" }),
    ).toHaveLength(2);

    await press("Ovid");
    await press("Metamorphoses");

    await expect(
      screen.findByRole("link", { name: "De Cicerone" }),
    ).resolves.toBeDefined();
    expect(
      within(screen.getByRole("link", { name: "De Cicerone" })).getByText(
        "Cicero",
        { selector: "strong" },
      ),
    ).toBeDefined();
  });

  it("sets no search in bold in the heading of the texts left over", async () => {
    serveLibraryApi();
    renderPage({ ...toLibrarySearch("o"), grouping: { facets: ["province"] } });

    const named = await screen.findByRole("button", { name: /^Roma /u });
    const other = screen.getByRole("button", { name: /^Other /u });

    expect(within(named).getByText("o", { selector: "strong" })).toBeDefined();
    expect(other.querySelector("strong")).toBeNull();
  });

  it("asks for the page turned to", async () => {
    const api = serveLibraryApi();
    api.total = 120;
    renderPage({ pagination: { page: 2, size: 25 } });
    await screen.findByRole("button", { name: /^Ovid /u });

    fireEvent.click(
      within(strip("Page")).getByRole("button", { name: /next/iu }),
    );

    await waitFor(() => {
      expect(api.facetRequests.at(-1)?.query.pagination).toStrictEqual({
        page: 3,
        size: 25,
      });
    });
    await settleGraphqlMockServer();
  });

  it("says when nothing is found, the search still in view", async () => {
    const api = serveLibraryApi();
    api.texts = [];
    renderPage({ ...UNGROUPED, ...toLibrarySearch("zzz") });

    await expect(screen.findByText("No results")).resolves.toBeDefined();
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("zzz");
  });

  it("offers the way back for a slug the catalog does not know, reading nothing", async () => {
    const api = serveLibraryApi();
    renderPage({ grouping: { facets: ["mood"] } });

    await expect(
      screen.findByRole("link", { name: "Back to the defaults" }),
    ).resolves.toBeDefined();
    expect(api.facetRequests).toStrictEqual([]);
  });
});
