import { QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  configure,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BARE_ATTRIBUTE } from "../query-bar/query-bar.constants";
import { createQueryClient } from "../query-client/query-client.utilities";
import { useOpenPaths } from "../query-link/hooks/use-open-paths/use-open-paths";

import { OpenNoticeRegion } from "./components/open-notice-region/open-notice-region";
import { useResults } from "./hooks/use-results/use-results";
import { QueryResults } from "./query-results";
import {
  CATALOG,
  COLUMNS,
  renderCard,
  renderCells,
  serveReads,
  toRowsOptions,
  withClient,
} from "./query-results.fixtures";

import type { QueryCatalog } from "../query-bar/query-bar.types";
import type { QueryState } from "../query-link/components/query-language/query-language.types";
import type { QueryResultsProperties } from "./query-results";
import type { Item } from "./query-results.fixtures";
import type { QueryResultsDetail } from "./query-results.types";
import type { ReactNode } from "react";

// A loaded CI runner can take over a second, the default, to draw a hundred headings; a wait that succeeds ends at once either way.
configure({ asyncUtilTimeout: 4000 });

const SHARED_CATALOG: QueryCatalog = {
  attributes: [
    {
      ...BARE_ATTRIBUTE,
      name: "Color",
      slug: "color",
    },
  ],
  displays: [],
  layouts: [],
  views: [],
};

interface PageProperties {
  initial: QueryState;
  overrides?: Partial<QueryResultsProperties<Item>>;
  reads: Reads;
}

type Reads = ReturnType<typeof serveReads>;

/** How many times the results say aloud that they are loading. */
function countAnnounced(): number {
  return screen.queryAllByRole("status", { name: "Loading" }).length;
}

/** How many skeletons of a shape, or of any, stand in for what is read. */
function countSkeletons(shape = ""): number {
  const selector = shape ? `[data-skeleton="${shape}"]` : "[data-skeleton]";

  return document.querySelectorAll(selector).length;
}

/** The heading button that starts with a name, once drawn. */
async function findHeading(name: string): Promise<HTMLElement> {
  return screen.findByRole("button", { name: new RegExp(`^${name} `, "u") });
}

/** Whether the results say they are being read. */
function isBusy(): boolean {
  return (
    screen.getByTestId("query-results").querySelector("[aria-busy]") !== null
  );
}

/** A page over a query it keeps, as a route keeps it in the link. */
function Page(properties: Readonly<PageProperties>): ReactNode {
  const { initial, overrides, reads } = properties;
  const [kept, setValue] = useState(initial);
  const value = overrides?.value ?? kept;
  const { onTotal, results, total } = useResults("items", value);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange: setValue,
    value,
  });

  return (
    <>
      <output data-testid="total">{total ?? "unknown"}</output>
      {[0, 1].map((facet) => (
        <button
          key={facet}
          onClick={() => {
            expandAll(facet);
          }}
          type="button"
        >
          Expand {facet}
        </button>
      ))}
      <button
        onClick={() => {
          collapseAll(0);
        }}
        type="button"
      >
        Collapse 0
      </button>
      <button
        onClick={() => {
          changeQuery({
            ...value,
            display: ["large"],
            layout: value.layout === "table" ? "list" : "table",
          });
        }}
        type="button"
      >
        Redraw
      </button>
      <OpenNoticeRegion notice={notice} />
      <QueryResults
        catalog={CATALOG}
        columns={COLUMNS}
        depth={value.grouping?.facets.length ?? 0}
        noun="items"
        onChange={changeQuery}
        onTotal={onTotal}
        // New functions on every render, as inline ones would be.
        readFacet={async (query, path, read) =>
          reads.readFacet(query, path, read)
        }
        readRows={async (query, path, read) =>
          reads.readRows(query, path, read)
        }
        renderCard={(item) => renderCard(item)}
        renderCells={(item, isOpen, columns) =>
          renderCells(item, isOpen, columns)
        }
        results={results}
        rowKey={(item) => item.id}
        value={value}
        {...overrides}
      />
    </>
  );
}

/** Presses the heading that starts with a name. */
async function press(name: string): Promise<void> {
  fireEvent.click(await findHeading(name));
}

/** Draws the page over a query, the layout a table unless named. */
function renderPage(
  state: Partial<QueryState> = {},
  reads = serveReads(),
  overrides: Partial<QueryResultsProperties<Item>> = {},
): Reads {
  render(
    <Page
      initial={{ display: [], layout: "table", ...state }}
      overrides={overrides}
      reads={reads}
    />,
    { wrapper: withClient() },
  );

  return reads;
}

/** Draws a table whose rows open, and returns what sorts it anew. */
function renderSortable(state: Partial<QueryState>, reads: Reads): () => void {
  const value: QueryState = { display: [], layout: "table", ...state };
  const draw = (shown: QueryState): ReactNode => (
    <Page
      initial={value}
      overrides={{ detail: DETAIL, value: shown }}
      reads={reads}
    />
  );
  const { rerender } = render(draw(value), { wrapper: withClient() });

  return () => {
    rerender(
      draw({
        ...value,
        sorting: { facets: [{ field: "weight", order: "DESCENDING" }] },
      }),
    );
  };
}

/** The text of each row, in order. */
function rowTexts(): string[] {
  return screen.getAllByRole("row").map((row) => row.textContent.trim());
}

/** Reads whose headings weigh from 3 to 9, once their weight is selected. */
function serveWeights(reads: Reads): Reads {
  return {
    ...reads,
    readFacet: async (query, path, read) => {
      const answer = await reads.readFacet(query, path, read);
      const properties = (query.selecting?.attributes ?? []).map((slug) => ({
        slug,
        values: ["3", "9"],
      }));

      return {
        ...answer,
        headings: answer.headings.map((heading) => ({
          ...heading,
          properties,
        })),
      };
    },
  };
}

/** Lets every answered read be drawn. */
async function settle(): Promise<void> {
  await act(
    async () =>
      new Promise((resolve) => {
        setTimeout(resolve, 0);
      }),
  );
}

const DETAIL: QueryResultsDetail<Item> = {
  nameOf: ({ id }) => id,
  render: ({ id }) => `About ${id}`,
};
const SORTED_ITEMS: Item[] = [
  { id: "item-3", weight: 2 },
  { id: "item-2", weight: 1 },
  { id: "item-1", weight: 0 },
];
const NESTED = { grouping: { facets: ["color", "shape"] } };
const GROUPED = { grouping: { facets: ["color"] } };

describe(QueryResults, () => {
  // jsdom does not scroll, and a resized heading is scrolled back into view.
  beforeEach(() => {
    Element.prototype.scrollIntoView = (): void => {};
  });

  it.each([
    ["rows", {}, "rowRequests"],
    ["headings", GROUPED, "facetRequests"],
  ] as const)(
    "reads %s by the catalog's default page size",
    async (_, state, asked) => {
      const reads = renderPage(state, serveReads(), {
        catalog: { ...CATALOG, pageSizes: [10, 20] },
      });
      await settle();

      expect(reads[asked][0]?.query.pagination).toStrictEqual({
        page: 1,
        size: 10,
      });
    },
  );

  it("reads and pages an opened heading by the catalog's sizes", async () => {
    const reads = serveReads();
    reads.counts.rows = 30;
    renderPage(GROUPED, reads, {
      catalog: { ...CATALOG, pageSizes: [10, 20] },
    });

    await press("red");
    const pager = await screen.findByRole("group", { name: "red pager" });

    expect(reads.rowRequests[0]?.query.pagination).toStrictEqual({
      page: 1,
      size: 10,
    });

    fireEvent.click(within(pager).getByRole("button", { name: /of 30/u }));
    const sizes = await screen.findByRole("group", { name: "Rows per page" });

    expect(
      within(sizes)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toStrictEqual(["10", "20"]);
  });

  it("reads by the page sizes of its catalog", async () => {
    const reads = serveReads();
    renderPage({}, reads, {
      catalog: { ...SHARED_CATALOG, pageSizes: [10] },
    });

    await expect(screen.findByTestId("query-results")).resolves.toBeDefined();
    await waitFor(() => {
      expect(reads.rowRequests.at(-1)?.query.pagination?.size).toBe(10);
    });
  });

  it("applies its class name", () => {
    renderPage({}, serveReads(), { className: "query-results" });

    expect(screen.getByTestId("query-results").className).toBe("query-results");
  });

  it("draws one table with the application's columns, its header stuck", async () => {
    renderPage();

    await screen.findByRole("rowheader", { name: "item-1" });

    expect(screen.getAllByRole("table")).toHaveLength(1);
    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Item", "Weight"]);
    expect(screen.getAllByRole("rowgroup")[0]?.className).toContain("sticky");
  });

  it("spans headings, skeletons, footers and details across the end column", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    renderPage(GROUPED, reads, { detail: DETAIL });
    const heading = await findHeading("red");
    const release = reads.hold();
    fireEvent.click(heading);
    const skeleton = document.querySelector('[data-skeleton="rows"]');

    expect(skeleton?.children).toHaveLength(4);

    release();
    fireEvent.click(
      await screen.findByRole("button", { name: "Details of item-1" }),
    );
    const pager = screen.getByRole("group", { name: "red pager" });

    expect(rowTexts()[0]).toBe("OpenItemWeightDetails");
    expect(
      [
        heading.closest("tr")?.querySelector("th"),
        screen.getByText("About item-1").closest("td"),
        pager.closest("td"),
      ].map((cell) => cell?.colSpan),
    ).toStrictEqual([3, 3, 3]);
  });

  it("keeps a row open with its item while a re-sort is read", async () => {
    const reads = serveReads();
    const sortAgain = renderSortable(
      {},
      {
        ...reads,
        readRows: async (query, path, read) => {
          const answer = await reads.readRows(query, path, read);

          return query.sorting ? { rows: SORTED_ITEMS, total: 3 } : answer;
        },
      },
    );
    fireEvent.click(
      await screen.findByRole("button", { name: "Details of item-1" }),
    );
    const release = reads.hold();
    sortAgain();

    expect(countSkeletons("rows")).toBeGreaterThan(0);
    expect(screen.queryByText("About item-1")).toBeNull();

    release();
    await screen.findByText("About item-1");

    expect(rowTexts()).toStrictEqual([
      "ItemWeightDetails",
      "item-32",
      "item-21",
      "item-10",
      "About item-1",
    ]);
  });

  it("opens a row under one heading alone, and keeps a closed one closed", async () => {
    const reads = serveReads();
    const sortAgain = renderSortable(
      { ...GROUPED, open: { "color/blue": 1, "color/red": 1 } },
      reads,
    );
    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: /^Details of/u }),
      ).toHaveLength(6);
    });
    const [red] = screen.getAllByRole("button", { name: "Details of item-1" });
    const [closed] = screen.getAllByRole("button", {
      name: "Details of item-2",
    });
    for (const caret of [red, closed, closed])
      if (caret) fireEvent.click(caret);
    const release = reads.hold();
    sortAgain();
    await waitFor(() => {
      expect(countSkeletons()).toBeGreaterThan(0);
    });
    release();
    await screen.findByText("About item-1");
    await waitFor(() => {
      expect(isBusy()).toBe(false);
    });

    expect(rowTexts()).toStrictEqual([
      "OpenItemWeightDetails",
      "red 2",
      "item-10",
      "About item-1",
      "item-21",
      "item-32",
      "blue 2",
      "item-10",
      "item-21",
      "item-32",
    ]);
  });

  it("draws cards in a grid as wide at least as the application says", async () => {
    renderPage({ layout: "list" }, serveReads(), {
      cardMinimumWidth: "30rem",
    });

    await screen.findByText("item-1");

    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(
      screen.getByRole("list").style.getPropertyValue("--query-card-width"),
    ).toBe("30rem");
  });

  it("packs headings, and the cards of an open one, in a grid", async () => {
    renderPage({ ...NESTED, layout: "grid" });
    await findHeading("red");
    await press("blue");
    await findHeading("square");

    expect(screen.queryByRole("table")).toBeNull();
    expect(document.querySelectorAll("ul[data-masonry]")).toHaveLength(2);
  });

  it("nests headings and rows in the one table, reading only the open", async () => {
    const reads = renderPage(NESTED);
    await findHeading("red");

    expect(reads.facetRequests).toHaveLength(1);
    expect(reads.rowRequests).toHaveLength(0);

    await press("blue");
    await press("square");
    await screen.findByRole("rowheader", { name: "item-1" });

    expect(rowTexts()).toStrictEqual([
      "OpenItemWeight",
      "red 2",
      "blue 2",
      "round 2",
      "square 2",
      "item-10",
      "item-21",
      "item-32",
    ]);
    expect(reads.facetRequests).toHaveLength(2);
    expect(reads.rowRequests[0]?.path).toStrictEqual([
      "color/blue",
      "shape/square",
    ]);

    const headings = [await findHeading("blue"), await findHeading("square")];
    const row = screen.getByRole("rowheader", { name: "item-1" }).parentElement;

    expect(
      headings.map((caret) => {
        const name = caret.closest("tr")?.querySelector("th");

        return [name?.colSpan, name?.style.paddingInlineStart];
      }),
    ).toStrictEqual([
      [2, "0.5rem"],
      [2, "2rem"],
    ]);
    expect(row?.style.getPropertyValue("--query-indent")).toBe("3.5rem");
    expect(row?.className).toContain("[&>th]:ps-(--query-indent)");
    // The carets' column, then the application's cells.
    expect(row?.children).toHaveLength(3);
  });

  it("nests cards, each pager at the bottom of its own", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    renderPage({ ...NESTED, layout: "list" }, reads);

    await press("blue");
    await press("square");
    const pager = await screen.findByRole("group", { name: "square pager" });
    const blue = screen
      .getAllByTestId("heading-item")
      .find((card) => card.textContent.startsWith("blue"));

    expect(blue?.contains(pager)).toBe(true);
    expect(screen.queryByRole("group", { name: "blue pager" })).toBeNull();
  });

  it("shows loading and failing as rows", async () => {
    const reads = serveReads();
    reads.fail("Down.");
    renderPage(NESTED, reads);

    expect(document.querySelector("tr[data-skeleton]")).not.toBeNull();
    await expect(
      screen.findByText("Down.").then((text) => text.closest("tr")),
    ).resolves.not.toBeNull();
    expect(screen.getByText("The items could not be read")).toBeDefined();
  });

  it("retries a failed read in place, the rest of the page standing", async () => {
    const reads = serveReads();
    reads.fail("Down.");
    renderPage({ layout: "list" }, reads);
    await screen.findByText("Down.");

    expect(screen.getByRole("button", { name: "Redraw" })).toBeDefined();

    reads.recover();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await expect(screen.findByText("item-1")).resolves.toBeDefined();
  });

  it("describes a failure as the application does", async () => {
    const reads = serveReads();
    reads.fail("Gone.");
    renderPage({}, reads, {
      describeFailure: () => ({
        action: <a href="/">Back</a>,
        title: "Not found",
      }),
    });

    await screen.findByText("Gone.");

    expect(screen.getByText("Not found")).toBeDefined();
    expect(screen.getByRole("link", { name: "Back" })).toBeDefined();
  });

  it("says when there is nothing to show", async () => {
    const reads = serveReads();
    reads.counts.rows = 0;
    renderPage({}, reads);

    await expect(screen.findByText("No results")).resolves.toBeDefined();
  });

  it("pages a heading with a row named after it", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    renderPage(GROUPED, reads);

    await press("red");
    const pager = await screen.findByRole("group", { name: "red pager" });

    expect(pager.closest("td")?.getAttribute("colspan")).toBe("2");

    fireEvent.click(within(pager).getByRole("button", { name: "Next page" }));

    await screen.findByRole("button", { name: "red 51 to 60 of 60" });
    expect(reads.rowRequests.at(-1)).toMatchObject({
      path: ["color/red"],
      query: { pagination: { page: 2, size: 50 } },
    });
    // The headings' own page did not turn, so they are not read again.
    expect(reads.facetRequests).toHaveLength(1);
  });

  it("changes every facet's page size from a heading's pager", async () => {
    const reads = serveReads();
    reads.counts.rows = 120;
    renderPage({ ...GROUPED, open: { "color/red": 2 } }, reads);

    fireEvent.click(
      await screen.findByRole("button", { name: "red 51 to 100 of 120" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "25" }));

    await screen.findByRole("button", { name: "red 1 to 25 of 120" });
    expect(reads.rowRequests.at(-1)?.query.pagination).toStrictEqual({
      page: 1,
      size: 25,
    });
    expect(reads.facetRequests.at(-1)?.query.pagination?.size).toBe(25);
  });

  it("lets a reader back from a page past the last", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    renderPage({ ...GROUPED, open: { "color/red": 3 } }, reads);

    fireEvent.click(
      within(await screen.findByRole("group", { name: "red pager" })).getByRole(
        "button",
        { name: "Previous page" },
      ),
    );

    await expect(
      screen.findByRole("button", { name: "red 51 to 60 of 60" }),
    ).resolves.toBeDefined();
  });

  it("opens every drawn heading of a facet, and closes them", async () => {
    const reads = renderPage(NESTED);
    await findHeading("red");

    fireEvent.click(screen.getByRole("button", { name: "Expand 1" }));
    await settle();

    // The second facet's headings are not drawn, so there is nothing to open.
    expect(reads.facetRequests).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Expand 0" }));
    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /^round /u })).toHaveLength(
        2,
      );
    });
    await settle();
    expect(reads.rowRequests).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "Expand 1" }));
    await waitFor(() => {
      expect(reads.rowRequests).toHaveLength(4);
    });

    fireEvent.click(screen.getByRole("button", { name: "Collapse 0" }));

    expect(screen.queryByRole("button", { name: /^round /u })).toBeNull();
  });

  it("says aloud that no more headings can be opened", async () => {
    renderPage({ ...GROUPED, open: { [`x/${"x".repeat(5960)}`]: 1 } });

    await press("red");

    expect(screen.getByTestId("open-notice-region").textContent).toBe(
      "Too many headings are open. Close some to open more.",
    );
  });

  it("reads nothing for a change only the page draws", async () => {
    const reads = renderPage({
      ...GROUPED,
      open: { "color/red": 1 },
    });
    await screen.findByRole("rowheader", { name: "item-1" });

    fireEvent.click(screen.getByRole("button", { name: "Redraw" }));
    await screen.findByText("item-1");
    fireEvent.click(screen.getByRole("button", { name: "Redraw" }));
    await press("red");
    await press("red");
    await screen.findByRole("rowheader", { name: "item-1" });
    await settle();

    expect(reads.facetRequests).toHaveLength(1);
    expect(reads.rowRequests).toHaveLength(1);
  });

  it.each(["list", "table"] as const)(
    "keeps a heading's pager, focused, over skeleton %s while its next page is read",
    async (layout) => {
      const reads = serveReads();
      reads.counts.rows = 60;
      renderPage({ ...GROUPED, layout, open: { "color/red": 1 } }, reads);
      const next = await screen.findByRole("button", { name: "Next page" });
      const release = reads.hold();

      next.focus();
      fireEvent.click(next);

      expect(screen.queryByText("item-1")).toBeNull();
      expect(countSkeletons("rows")).toBe(layout === "table" ? 12 : 0);
      expect(countSkeletons("cards")).toBe(layout === "table" ? 0 : 12);
      expect(document.activeElement).toBe(next);
      expect(
        screen.getByRole("button", { name: "red 51 to 60 of 60" }),
      ).toBeDefined();

      release();
      await screen.findByText("item-51");

      expect(countSkeletons()).toBe(0);
      expect(document.activeElement).toBe(next);
    },
  );

  it.each([
    // Fifty rows of 37 pixels, twelve of them drawn.
    ["table", "tr[data-skeleton='gap'] td", "height", "1406px"],
    ["list", "[data-testid='facet-skeleton']", "minHeight", "800px"],
  ] as const)(
    "holds a heading's height in a %s while its next page is read",
    async (layout, selector, property, held) => {
      vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(
        37,
      );
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
        new DOMRect(0, 0, 0, 800),
      );
      const reads = serveReads();
      reads.counts.rows = 120;
      renderPage({ ...GROUPED, layout, open: { "color/red": 1 } }, reads);
      const next = await screen.findByRole("button", { name: "Next page" });
      const release = reads.hold();

      fireEvent.click(next);

      expect(
        document.querySelector<HTMLElement>(selector)?.style[property],
      ).toBe(held);

      release();
      await screen.findByText("item-51");
      vi.restoreAllMocks();
    },
  );

  it("holds a heading's height through a page turned from before it is read", async () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 0, 800),
    );
    const reads = serveReads();
    reads.counts.rows = 120;
    renderPage({ ...GROUPED, layout: "list", open: { "color/red": 1 } }, reads);
    const next = await screen.findByRole("button", { name: "Next page" });
    const release = reads.hold();

    fireEvent.click(next);
    // No entries are drawn to measure this time.
    fireEvent.click(next);

    expect(screen.getByTestId("facet-skeleton").style.minHeight).toBe("800px");

    release();
    await screen.findByText("item-101");
    vi.restoreAllMocks();
  });

  it.each([
    ["table", "rows"],
    ["list", "cards"],
  ] as const)(
    "draws a %s of skeletons for another query before it is answered",
    async (layout, shape) => {
      const reads = serveReads();
      const value: QueryState = { display: [], layout };
      const page = (next: QueryState): ReactNode => (
        <Page
          initial={value}
          overrides={{ value: next }}
          reads={reads}
        />
      );
      const view = render(page(value), { wrapper: withClient() });
      await screen.findByText("item-1");

      expect(isBusy()).toBe(false);
      expect(countAnnounced()).toBe(0);

      const release = reads.hold();
      view.rerender(page({ ...value, viewing: { view: "other" } }));

      expect(screen.queryByText("item-1")).toBeNull();
      expect(countSkeletons(shape)).toBe(12);
      expect(isBusy()).toBe(true);
      expect(countAnnounced()).toBe(1);
      // Chrome would otherwise scroll after whatever it anchored on goes.
      expect(
        screen.getByTestId("query-results").querySelector("[aria-busy]")
          ?.className,
      ).toBe("[overflow-anchor:none]");

      // The answer already held is drawn at once.
      view.rerender(page(value));

      expect(screen.getByText("item-1")).toBeDefined();
      expect(countSkeletons()).toBe(0);

      release();
      await settle();

      expect(isBusy()).toBe(false);
      expect(countAnnounced()).toBe(0);
    },
  );

  it("draws as many skeletons as a smaller page holds", () => {
    renderPage({ pagination: { page: 1, size: 5 } });

    expect(countSkeletons("rows")).toBe(5);
  });

  it.each(["list", "table"] as const)(
    "draws skeletons beneath only the heading opened in a %s",
    async (layout) => {
      const reads = serveReads();
      renderPage({ ...GROUPED, layout }, reads);
      await findHeading("red");
      const release = reads.hold();

      await press("red");

      expect(countSkeletons("headings")).toBe(0);
      expect(countSkeletons(layout === "table" ? "rows" : "cards")).toBe(12);
      await expect(findHeading("blue")).resolves.toBeDefined();

      release();

      await waitFor(() => {
        expect(countSkeletons()).toBe(0);
      });
    },
  );

  it.each(["list", "table"] as const)(
    "draws heading skeletons in a %s until the facet is read",
    async (layout) => {
      renderPage({ ...GROUPED, layout });

      expect(countSkeletons("headings")).toBe(12);
      expect(countAnnounced()).toBe(1);

      await findHeading("red");

      expect(countSkeletons()).toBe(0);
    },
  );

  it("draws a failure in place of skeletons, and skeletons on a retry", async () => {
    const reads = serveReads();
    reads.fail("Down.");
    renderPage({}, reads);
    await screen.findByText("Down.");

    expect(countSkeletons()).toBe(0);

    reads.recover();
    const release = reads.hold();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(countSkeletons("rows")).toBe(12);
    });
    expect(screen.queryByText("Down.")).toBeNull();

    release();
    await screen.findByText("item-1");
  });

  it("writes no skeletons into a server's page that holds the answers", async () => {
    const reads = serveReads();
    const client = createQueryClient();
    const value: QueryState = { display: [], layout: "table" };
    const page = (
      <QueryClientProvider client={client}>
        <Page
          initial={value}
          reads={reads}
        />
      </QueryClientProvider>
    );

    expect(renderToString(page)).toContain("data-skeleton");

    await client.query(
      toRowsOptions({ noun: "items", readRows: reads.readRows, value }, []),
    );
    const html = renderToString(page);

    expect(html).toContain("item-1");
    expect(html).not.toContain("data-skeleton");
  });

  it("never draws a late answer to an older query over a newer one", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    const value: QueryState = { display: [], layout: "list" };
    const page = (next: QueryState): ReactNode => (
      <Page
        initial={value}
        overrides={{ value: next }}
        reads={reads}
      />
    );
    const release = reads.hold();
    const view = render(page(value), { wrapper: withClient() });
    reads.pass();
    view.rerender(page({ ...value, pagination: { page: 2, size: 50 } }));
    await screen.findByText("item-51");

    release();
    await settle();

    expect(screen.getByText("item-51")).toBeDefined();
    expect(screen.queryByText("item-1")).toBeNull();
  });

  it("keeps the total across a page turn, not across another query", async () => {
    const reads = serveReads();
    reads.counts.rows = 60;
    const value: QueryState = { display: [], layout: "list" };
    const page = (next: QueryState): ReactNode => (
      <Page
        initial={value}
        overrides={{ value: next }}
        reads={reads}
      />
    );
    const view = render(page(value), { wrapper: withClient() });
    await screen.findByText("item-1");

    await waitFor(() => {
      expect(screen.getByTestId("total").textContent).toBe("60");
    });

    const release = reads.hold();
    view.rerender(page({ ...value, pagination: { page: 2, size: 50 } }));

    expect(screen.queryByText("item-1")).toBeNull();
    expect(screen.getByTestId("total").textContent).toBe("60");

    reads.fail("Down.");
    view.rerender(page({ ...value, viewing: { view: "other" } }));

    expect(screen.queryByText("item-1")).toBeNull();
    expect(screen.getByTestId("total").textContent).toBe("unknown");

    release();
    await screen.findByText("Down.");

    expect(screen.getByTestId("total").textContent).toBe("unknown");
  });

  it.each([
    ["a heading low on the top page", ["color"], ["color29"]],
    [
      "one low on its parent's page",
      ["color", "shape"],
      ["color29", "shape40"],
    ],
  ])(
    "keeps %s drawn and in view at a smaller page",
    async (_what, facets, names) => {
      const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
      Element.prototype.scrollIntoView = scrollIntoView;
      const reads = serveReads();
      reads.counts.headings = 120;
      reads.counts.rows = 120;
      const open: Record<string, number> = { "color/color29": 1 };
      if (facets.length > 1) open["color/color29>shape/shape40"] = 1;
      renderPage({ grouping: { facets }, layout: "list", open }, reads);

      fireEvent.click(
        await screen.findByRole("button", {
          name: `${names.at(-1)} 1 to 50 of 120`,
        }),
      );
      fireEvent.click(await screen.findByRole("button", { name: "25" }));

      await screen.findByRole("button", {
        name: `${names.at(-1)} 1 to 25 of 120`,
      });
      await settle();

      const headings = await Promise.all(
        names.map(async (name) =>
          screen.findByRole("button", {
            expanded: true,
            name: new RegExp(`^${name} `, "u"),
          }),
        ),
      );
      await waitFor(() => {
        expect(scrollIntoView.mock.contexts.at(-1)).toBe(headings.at(-1));
      });

      expect(scrollIntoView).toHaveBeenLastCalledWith({ block: "nearest" });
      // The pager pressed went with its page, so focus follows the heading.
      expect(document.activeElement).toBe(headings.at(-1));
    },
  );

  it("sends one request for two readers of one facet", async () => {
    const reads = serveReads();
    const client = createQueryClient();
    const value: QueryState = { display: [], layout: "list" };

    render(
      <>
        <Page
          initial={value}
          reads={reads}
        />
        <Page
          initial={value}
          reads={reads}
        />
      </>,
      { wrapper: withClient(client) },
    );

    await waitFor(() => {
      expect(screen.getAllByText("item-1")).toHaveLength(2);
    });
    expect(reads.rowRequests).toHaveLength(1);
  });

  it("shows an earlier query's answer again with no wait or request", async () => {
    const reads = serveReads();
    const value: QueryState = { display: [], layout: "list" };
    const page = (next: QueryState): ReactNode => (
      <Page
        initial={value}
        overrides={{ value: next }}
        reads={reads}
      />
    );
    const view = render(page(value), { wrapper: withClient() });
    await screen.findByText("item-1");
    view.rerender(page({ ...value, viewing: { view: "other" } }));
    await screen.findByText("item-1");

    view.rerender(page(value));

    expect(screen.getByText("item-1")).toBeDefined();
    expect(countSkeletons()).toBe(0);
    expect(reads.rowRequests).toHaveLength(2);
  });

  it("aborts the request of a query left behind", async () => {
    const reads = serveReads();
    const value: QueryState = { display: [], layout: "list" };
    const page = (next: QueryState): ReactNode => (
      <Page
        initial={value}
        overrides={{ value: next }}
        reads={reads}
      />
    );
    const release = reads.hold();
    const view = render(page(value), { wrapper: withClient() });
    await settle();

    expect(reads.rowRequests[0]?.signal.aborted).toBe(false);

    view.rerender(page({ ...value, viewing: { view: "other" } }));
    await settle();

    expect(reads.rowRequests.map(({ signal }) => signal.aborted)).toStrictEqual(
      [true, false],
    );

    release();
    await settle();
  });

  it("asks again only for the facet that failed, the others drawn", async () => {
    const reads = serveReads();
    let isDown = true;
    renderPage(
      { ...GROUPED, open: { "color/blue": 1, "color/red": 1 } },
      reads,
      {
        readRows: async (query, path, read) => {
          if (path[0] === "color/red" && isDown) {
            reads.rowRequests.push({ path, query, signal: read.signal });
            throw new Error("Down.");
          }

          return reads.readRows(query, path, read);
        },
      },
    );
    await screen.findByText("Down.");
    await screen.findByRole("rowheader", { name: "item-1" });
    isDown = false;

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(screen.getAllByRole("rowheader", { name: "item-1" })).toHaveLength(
        2,
      );
    });
    expect(reads.facetRequests).toHaveLength(1);
    expect(reads.rowRequests.map(({ path }) => path[0])).toStrictEqual([
      "color/red",
      "color/blue",
      "color/red",
    ]);
  });

  it.each([
    ["rows", {}, "rows"],
    ["headings", GROUPED, "headings"],
    ["cards", { layout: "list" }, "cards"],
  ])(
    "holds the place of %s, reading nothing, until its catalog is read",
    async (_, state, shape) => {
      const catalog = { ...CATALOG, isLoading: true };
      const reads = renderPage(state, serveReads(), { catalog });
      await settle();

      expect(countSkeletons(shape)).toBeGreaterThan(0);
      expect(isBusy()).toBe(true);
      expect(countAnnounced()).toBe(1);
      expect([...reads.facetRequests, ...reads.rowRequests]).toHaveLength(0);
    },
  );

  describe("with groups that have properties", () => {
    const catalog: QueryCatalog = {
      ...CATALOG,
      attributes: [
        {
          ...BARE_ATTRIBUTE,
          name: "Color",
          properties: ["weight"],
          slug: "color",
        },
        {
          ...BARE_ATTRIBUTE,
          name: "Weight",
          slug: "weight",
          valueType: "NUMBER",
        },
      ],
    };

    it.each([
      ["under a heading that shows it", GROUPED, ["Open", "Item"]],
      ["under no heading", {}, ["Item", "Weight"]],
    ] as const)(
      "draws a property's column %s",
      async (_where, group, heads) => {
        renderPage(
          {
            ...group,
            open: { "color/red": 1 },
            selecting: { attributes: ["weight"] },
          },
          serveWeights(serveReads()),
          { catalog },
        );
        const item = await screen.findByText("item-1");
        const table = within(screen.getByRole("table"));

        expect(
          table
            .getAllByRole("columnheader")
            .slice(0, heads.length)
            .map(({ textContent }) => textContent),
        ).toStrictEqual(heads);
        expect(item.closest("tr")?.children).toHaveLength(2);
        expect(screen.queryAllByText("Weight")).toHaveLength(
          heads.at(-1) === "Weight" ? 1 : 0,
        );
      },
    );

    it("spans headings and details across the columns left and the end column", async () => {
      renderPage(
        {
          ...GROUPED,
          open: { "color/red": 1 },
          selecting: { attributes: ["weight"] },
        },
        serveWeights(serveReads()),
        { catalog, detail: DETAIL },
      );
      fireEvent.click(
        await screen.findByRole("button", { name: "Details of item-1" }),
      );
      const heading = await findHeading("red");

      expect(
        [
          heading.closest("tr")?.querySelector("th"),
          screen.getByText("About item-1").closest("td"),
        ].map((cell) => cell?.colSpan),
      ).toStrictEqual([2, 2]);
    });

    it("tells a card which columns are left to it", async () => {
      renderPage(
        { ...GROUPED, layout: "list", open: { "color/red": 1 } },
        serveReads(),
        {
          catalog,
          renderCard: (item, columns) => (
            <p>{`${item.id}: ${columns.map(({ slug }) => slug).join(",")}`}</p>
          ),
        },
      );

      await expect(screen.findByText("item-1: item")).resolves.toBeDefined();
    });

    it("reads a facet again once a property is selected, no heading left of the last", async () => {
      const reads = serveReads();
      const page = (attributes: readonly string[]): ReactNode => (
        <Page
          initial={{ display: [], layout: "list" }}
          overrides={{
            catalog,
            value: {
              ...GROUPED,
              display: [],
              layout: "list",
              selecting: { attributes },
            },
          }}
          reads={serveWeights(reads)}
        />
      );
      const view = render(page([]), { wrapper: withClient() });
      await findHeading("red");
      const release = reads.hold();

      view.rerender(page(["weight"]));

      expect(screen.queryByText("red")).toBeNull();

      release();

      await expect(
        screen.findByRole("button", { name: /^red Weight: 3 to 9 /u }),
      ).resolves.toBeDefined();
      expect(
        reads.facetRequests.map(({ query }) => query.selecting?.attributes),
      ).toStrictEqual([[], ["weight"]]);
    });

    it("draws names and properties as the application does, told their level", async () => {
      renderPage(
        { ...NESTED, open: { "color/red": 1 } },
        serveWeights(serveReads()),
        {
          catalog,
          renderName: ({ name }, level) => <b>{`${level}: ${name}`}</b>,
          renderProperties: ({ name }, level) => (
            <span>{`${name} at ${level}`}</span>
          ),
        },
      );

      await expect(screen.findByText("0: red")).resolves.toBeDefined();
      await expect(screen.findByText("red at 0")).resolves.toBeDefined();
      await expect(screen.findByText("1: round")).resolves.toBeDefined();
      await expect(screen.findByText("round at 1")).resolves.toBeDefined();
    });

    it.each(["list", "table"])(
      "leads each name in a %s, and what an open heading holds, as the application does",
      async (layout) => {
        renderPage(
          { ...NESTED, layout, open: { "color/red": 1 } },
          serveWeights(serveReads()),
          {
            catalog,
            renderIcon: (_heading, path) => <i>{path.join(" > ")}</i>,
            renderLead: ({ name }) => <p>{`All about ${name}`}</p>,
          },
        );

        const inner = await screen.findByText("color/red > shape/round");
        const lead = screen.getByText("All about red");

        expect(screen.getByText("color/red")).toBeDefined();
        expect(lead.compareDocumentPosition(inner)).toBe(
          Node.DOCUMENT_POSITION_FOLLOWING,
        );
        // Closed, so it says nothing yet.
        expect(screen.queryByText("All about round")).toBeNull();
      },
    );
  });
});
