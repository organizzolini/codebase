import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, onTestFinished, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import { serveNumbersApi } from "../../../testing/api/numbers-api";
import { TAG_ATTRIBUTES } from "../../../testing/api/tag-graph";
import { CATALOG } from "../../../testing/numbers-catalog";
import { RouterWrapper } from "../../../testing/router-wrapper";

import { NumbersPage } from "./numbers-page";

import type { QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

/**
 * Chooses an item of a group facet's menu. Both of the fixture's steps are
 * Digit sum's, so a facet is named by its place.
 */
async function choose(step: "Parity" | "Size", item: string): Promise<void> {
  const facet = within(screen.getByRole("group", { name: "Group" }))
    .getAllByRole("button", { name: "Digit sum" })
    .at(step === "Parity" ? 0 : -1);

  fireEvent.click(facet ?? expect.fail(`No facet of ${step}.`));
  fireEvent.click(await screen.findByRole("menuitem", { name: item }));
}

/** The heading button that starts with a name, once drawn. */
async function findHeading(name: string): Promise<HTMLElement> {
  return screen.findByRole("button", { name: new RegExp(`^${name} `, "u") });
}

/** Opens a strip's opener, returning its menu of columns. */
async function openMenu(strip: string): Promise<HTMLElement> {
  fireEvent.click(
    within(screen.getByRole("group", { name: strip })).getByRole("button", {
      name: strip,
    }),
  );

  return screen.findByTestId("attribute-menu");
}

/** The page over a query it keeps, as the route keeps it in the link. */
function Page(properties: Readonly<{ initial: QueryState }>): ReactNode {
  const [value, setValue] = useState(properties.initial);

  return (
    <NumbersPage
      catalog={CATALOG}
      onChange={setValue}
      value={value}
    />
  );
}

/** Presses the heading that starts with a name. */
async function press(name: string): Promise<void> {
  fireEvent.click(await findHeading(name));
}

/** Draws the page over a query, the layout a table unless named. */
function renderPage(state: Partial<QueryState> = {}): void {
  render(<Page initial={{ display: [], layout: "table", ...state }} />, {
    wrapper: RouterWrapper,
  });
}

/** The text of each row's cells, in order. */
function rowTexts(): string[] {
  return screen.getAllByRole("row").map((row) => row.textContent.trim());
}

/** Ticks a row by its box, which only a row that opens needs. */
function tick(row: HTMLElement): void {
  fireEvent.click(
    row.querySelector('[data-slot="attribute-box"]') ?? expect.fail("No box."),
  );
}

/** Presses each named row of a menu not yet open in turn, and returns the last. */
function walk(menu: HTMLElement, ...names: string[]): HTMLElement {
  let row = menu;

  for (const name of names) {
    row = within(menu).getByRole("treeitem", { name });
    if (row.getAttribute("aria-expanded") !== "true") fireEvent.click(row);
  }

  return row;
}

const NESTED = { grouping: { facets: ["parity", "size"] } };

describe(NumbersPage, () => {
  it.each([
    ["exact-ratio-type", "Perfection", "Exact ratio kind"],
    ["abundance", "Aliquot", "Abundance"],
    ["loop-type", "Aliquot", "Loop type"],
  ])("filters %s by Perfect under %s", async (field, root, attribute) => {
    serveNumbersApi();
    const onChange = vi.fn<(next: QueryState) => void>();
    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={onChange}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    walk(await openMenu("Filter"), root, attribute, "Perfect");

    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { field, operator: "IS", values: ["perfect"] },
    ]);
  });

  it("filters Weird as abundant-type IS weird", async () => {
    serveNumbersApi();
    const onChange = vi.fn<(next: QueryState) => void>();
    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={onChange}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    walk(await openMenu("Filter"), "Aliquot", "Abundant type", "Weird");

    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { field: "abundant-type", operator: "IS", values: ["weird"] },
    ]);
  });

  it("takes every comparison over a number attribute", async () => {
    serveNumbersApi();
    renderPage();

    walk(await openMenu("Filter"), "Number", "Digit sum");

    expect(
      within(screen.getByRole("combobox", { name: "Comparison" }))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toStrictEqual([
      "is",
      "is not",
      "is between",
      "is not between",
      "is more than",
      "is at least",
      "is less than",
      "is at most",
      "any value",
      "no value",
    ]);
  });

  it("ticks and clears ready-made ranges beside a typed comparison", async () => {
    serveNumbersApi();
    renderPage();
    const menu = await openMenu("Filter");

    walk(menu, "Number", "Digit sum", "odd", "even");
    fireEvent.change(within(menu).getByRole("spinbutton", { name: "Value" }), {
      target: { value: "3" },
    });
    fireEvent.click(within(menu).getByRole("button", { name: "Apply" }));

    await expect(
      screen.findByRole("button", { name: "even, odd" }),
    ).resolves.toBeDefined();
    expect(screen.getByRole("button", { name: "is any of" })).toBeDefined();
    expect(screen.getByRole("button", { name: "3" })).toBeDefined();

    walk(menu, "odd", "even");

    expect(screen.queryByRole("button", { name: "is any of" })).toBeNull();
    expect(screen.getByRole("button", { name: "3" })).toBeDefined();
  });

  it("joins a range with Or…, which the next tick writes to", async () => {
    serveNumbersApi();
    const onChange = vi.fn<(next: QueryState) => void>();
    function Watched(): ReactNode {
      const [value, setValue] = useState<QueryState>({
        display: [],
        filtering: {
          rules: [{ field: "parity", operator: "IS", values: ["odd"] }],
        },
        layout: "table",
      });

      return (
        <NumbersPage
          catalog={CATALOG}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
          value={value}
        />
      );
    }
    render(<Watched />, { wrapper: RouterWrapper });

    fireEvent.click(await screen.findByRole("button", { name: "Parity" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Or…" }));
    fireEvent.click(await screen.findByRole("button", { name: /^Size/u }));
    fireEvent.click(screen.getByRole("treeitem", { name: "large" }));

    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { either: "or-1", field: "parity", operator: "IS", values: ["odd"] },
      { either: "or-1", field: "size", operator: "IS", values: ["large"] },
    ]);
  });

  it("ticks a range in a phone's sheet", async () => {
    serveNumbersApi();
    vi.stubGlobal("innerWidth", 390);
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: /^Filter/u }));
    const sheet = await screen.findByRole("dialog");
    fireEvent.click(
      await within(sheet).findByRole("button", { name: "Digit sum, values" }),
    );
    fireEvent.click(within(sheet).getByRole("treeitem", { name: "even" }));

    expect(
      within(sheet).getByRole("button", { name: "Parity: even" }),
    ).toBeDefined();
    expect(
      within(sheet)
        .getByRole("treeitem", { name: "even" })
        .getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("ticks Perfect under each of its parents", async () => {
    serveNumbersApi();
    renderPage({
      filtering: {
        rules: [{ field: "abundance", operator: "IS", values: ["perfect"] }],
      },
    });
    const menu = await openMenu("Filter");

    for (const [root, attribute] of [
      ["Perfection", "Exact ratio kind"],
      ["Aliquot", "Abundance"],
      ["Aliquot", "Loop type"],
    ] as const) {
      walk(menu, root, attribute);
      const row = within(menu).getByRole("treeitem", { name: "Perfect" });

      expect(row.getAttribute("aria-checked")).toBe("true");
    }
  });

  it("offers no value, and no Other, over an attribute's values", async () => {
    serveNumbersApi();
    renderPage({
      filtering: {
        rules: [{ field: "abundance", operator: "IS", values: ["perfect"] }],
      },
    });

    fireEvent.click(
      within(screen.getByRole("group", { name: "Filter" })).getByRole(
        "button",
        { name: "is any of" },
      ),
    );

    await expect(
      screen.findByRole("menuitemradio", { name: "no value" }),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Other")).toBeNull();
  });

  it("opens a heading the API calls Other", async () => {
    const api = serveNumbersApi();
    renderPage({ grouping: { facets: ["perfection-type"] } });

    await press("other");
    await screen.findByRole("rowheader", { name: "4" });

    expect(api.numbersRequests.at(-1)?.query.path).toStrictEqual([
      "perfection-type/other",
    ]);
  });

  it("draws a facet of headings for each attribute under a grouped root", async () => {
    const api = serveNumbersApi();
    renderPage({ grouping: { facets: ["perfection"] } });

    await press("other");
    await waitFor(() => {
      expect(api.facetRequests.at(-1)?.query.path).toHaveLength(1);
    });
    expect(api.numbersRequests).toHaveLength(0);
  });

  it("lists Quasi perfect dimmed with its note, never picked", async () => {
    serveNumbersApi();
    const onChange = vi.fn<(next: QueryState) => void>();
    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={onChange}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    const row = walk(
      await openMenu("Filter"),
      "Quasi aliquot",
      "Quasi abundance",
      "Quasi perfect",
    );

    expect(row.getAttribute("aria-disabled")).toBe("true");
    expect(row.textContent).toContain("No number is known to be one.");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("groups by a root, a facet of headings for each of its attributes", async () => {
    const api = serveNumbersApi();
    renderPage();

    tick(walk(await openMenu("Group"), "Aliquot"));

    await waitFor(() => {
      expect(api.facetRequests.at(-1)?.query.grouping).toStrictEqual({
        facets: ["aliquot"],
      });
    });
  });

  it("groups by an attribute from under its root", async () => {
    const api = serveNumbersApi();
    renderPage();

    walk(await openMenu("Group"), "Aliquot", "Abundant type");

    await waitFor(() => {
      expect(api.facetRequests.at(-1)?.query.grouping).toStrictEqual({
        facets: ["abundant-type"],
      });
    });
  });

  it.each(TAG_ATTRIBUTES.filter(({ valueType }) => valueType === "CATEGORY"))(
    "lists the values of $slug under Select in its own order",
    async (row) => {
      serveNumbersApi();
      renderPage();
      const root = TAG_ATTRIBUTES.find(
        ({ slug }) => slug === row.parents[0]?.slug,
      );

      const menu = await openMenu("Select");
      walk(menu, root?.name ?? "", row.name);

      expect(
        within(within(menu).getByRole("tree", { name: row.name }))
          .getAllByRole("treeitem")
          .map((item) => item.textContent),
      ).toStrictEqual(
        TAG_ATTRIBUTES.flatMap(({ name, parents }) =>
          parents
            .filter(({ slug }) => slug === row.slug)
            .map(({ order }) => ({ name, order })),
        )
          .toSorted((a, b) => a.order - b.order)
          .map(({ name }) => expect.stringContaining(name) as string),
      );
    },
  );

  it.each(["Filter", "Select"])(
    "heads the %s menu with the roots' names alone",
    async (strip) => {
      serveNumbersApi();
      renderPage();
      const tree = await openMenu(strip);

      for (const root of ["Number", "Perfection", "Aliquot"]) {
        expect(
          within(tree).getByRole("treeitem", { name: root }),
        ).toBeDefined();
      }
      for (const heading of ["Tags", "Fields", "Values in ranges"]) {
        expect(
          within(tree).queryByRole("treeitem", { name: heading }),
        ).toBeNull();
      }
    },
  );

  it("selects every value of an attribute by its box", async () => {
    serveNumbersApi();
    renderPage();

    tick(walk(await openMenu("Select"), "Aliquot", "Abundance"));

    const strip = screen.getByRole("group", { hidden: true, name: "Select" });
    for (const name of ["Deficient", "Perfect", "Abundant"]) {
      expect(
        within(strip).getByRole("button", { hidden: true, name }),
      ).toBeDefined();
    }
  });

  it("reads nothing as an attribute opens", async () => {
    const api = serveNumbersApi();
    renderPage();

    const menu = await openMenu("Filter");
    walk(menu, "Aliquot", "Abundant type");
    await settleGraphqlMockServer();

    expect(within(menu).getByRole("treeitem", { name: "Weird" })).toBeDefined();
    expect(api.facetRequests).toHaveLength(0);
  });

  it("shows each value's count of numbers in the menus", async () => {
    serveNumbersApi();
    renderPage();

    const row = walk(
      await openMenu("Filter"),
      "Aliquot",
      "Abundance",
      "Deficient",
    );

    expect(row.textContent).toContain("1,234");
  });

  it("names a filter on an attribute", async () => {
    const api = serveNumbersApi();
    renderPage({
      filtering: {
        rules: [
          { field: "exact-ratio-type", operator: "IS", values: ["perfect"] },
        ],
      },
    });
    const strip = screen.getByRole("group", { name: "Filter" });

    expect(
      within(strip).getByRole("button", { name: "Exact ratio kind" }),
    ).toBeDefined();
    expect(
      within(strip).getByRole("button", { name: "Perfect" }),
    ).toBeDefined();
    await settleGraphqlMockServer();
    expect(api.facetRequests).toHaveLength(0);
    expect(api.numbersRequests).toHaveLength(1);
  });

  it("selects an end tag an old link names under Tags", async () => {
    serveNumbersApi();
    renderPage({ selecting: { attributes: ["weird"] } });

    await screen.findByRole("rowheader", { name: "4" });

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Number", "Tags"]);
    expect(
      within(screen.getByRole("group", { name: "Select" })).getByRole(
        "button",
        { name: "Weird" },
      ),
    ).toBeDefined();
  });

  it("shows a removed group's link as not found, with the way back", async () => {
    const api = serveNumbersApi();
    renderPage({ grouping: { facets: ["number-tens"] } });

    await expect(screen.findByText("Not found")).resolves.toBeDefined();
    expect(
      screen.getByRole("link", { name: "Back to the defaults" }),
    ).toBeDefined();
    expect(api.facetRequests).toHaveLength(0);
  });

  it("applies its class name", async () => {
    serveNumbersApi();

    render(
      <NumbersPage
        catalog={CATALOG}
        className="numbers-page"
        onChange={vi.fn<(next: QueryState) => void>()}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("numbers-page").className).toBe("numbers-page");
    await expect(screen.findByTestId("results-entries")).resolves.toBeDefined();
  });

  it("draws the numbers under the query bar when nothing is grouped", async () => {
    serveNumbersApi();

    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        value={{ display: [], layout: "list" }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("query-bar")).toBeDefined();
    await expect(screen.findByTestId("results-entries")).resolves.toBeDefined();
  });

  it("draws headings when grouped", async () => {
    serveNumbersApi();

    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        value={{
          display: [],
          grouping: { facets: ["parity"] },
          layout: "list",
        }}
      />,
      { wrapper: RouterWrapper },
    );

    await expect(screen.findAllByTestId("heading-item")).resolves.toHaveLength(
      2,
    );
  });

  it("draws a picked view's headings, opening to its last facet", async () => {
    const api = serveNumbersApi();

    renderPage({ layout: "list", viewing: { view: "by-parity" } });

    fireEvent.click(await screen.findByRole("button", { name: /even/ }));
    fireEvent.click(await screen.findByRole("button", { name: /large/ }));

    await expect(screen.findByTestId("results-entries")).resolves.toBeDefined();
    expect(api.numbersRequests.at(-1)?.query).toMatchObject({
      grouping: { facets: ["parity", "size"] },
      path: ["parity/even", "size/large"],
    });
    expect(api.numbersRequests.at(-1)?.query).not.toHaveProperty("viewing");
  });

  it("shows a view's filter, and keeps the rest as the reader's own once it is removed", async () => {
    const api = serveNumbersApi();
    const onChange = vi.fn<(next: QueryState) => void>();
    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={onChange}
        value={{
          display: [],
          layout: "list",
          viewing: { view: "weird-numbers" },
        }}
      />,
      { wrapper: RouterWrapper },
    );

    await screen.findAllByTestId("heading-item");

    expect(api.facetRequests[0]?.query.filtering).toStrictEqual({
      root: {
        and: [
          {
            condition: {
              field: "abundant-type",
              operator: "IS",
              values: ["weird"],
            },
          },
        ],
      },
    });

    fireEvent.click(
      within(screen.getByRole("group", { name: "Filter" })).getByRole(
        "button",
        { name: /^Abundant/u },
      ),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: /^Remove/u }));

    expect(onChange.mock.lastCall?.[0]).toStrictEqual({
      display: [],
      filtering: { rules: [] },
      grouping: { facets: ["parity"] },
      layout: "list",
    });
  });

  it("puts only a picked view's name in the link", async () => {
    serveNumbersApi();
    const onChange = vi.fn<(next: QueryState) => void>();
    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={onChange}
        value={{
          display: [],
          grouping: { facets: ["size"] },
          layout: "list",
        }}
      />,
      { wrapper: RouterWrapper },
    );

    fireEvent.click(
      within(screen.getByRole("group", { name: "View" })).getByRole("button", {
        name: "Custom",
      }),
    );
    fireEvent.click(
      await screen.findByRole("treeitem", { name: "Weird numbers" }),
    );

    expect(onChange.mock.lastCall?.[0]).toStrictEqual({
      display: [],
      layout: "list",
      viewing: { view: "weird-numbers" },
    });
  });

  it("draws one table with a column for each selected field", async () => {
    serveNumbersApi();
    renderPage({
      selecting: { attributes: ["divisor-count", "digit-sum"] },
    });

    await screen.findByRole("rowheader", { name: "4" });

    expect(screen.getAllByRole("table")).toHaveLength(1);
    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Number", "Divisor count", "Digit sum"]);
    expect(screen.getAllByRole("rowgroup")[0]?.className).toContain("sticky");
  });

  it("adds a Tags column only when a tag is selected", async () => {
    serveNumbersApi();
    renderPage({ selecting: { attributes: ["prime"] } });

    await screen.findByRole("rowheader", { name: "4" });

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Number", "Tags"]);
    expect(screen.getAllByText("Prime")).not.toHaveLength(0);
  });

  it("selects the default fields when the query names none", async () => {
    const api = serveNumbersApi();
    renderPage();

    await screen.findByRole("rowheader", { name: "4" });

    expect(api.numbersRequests[0]?.query.selecting).toStrictEqual({
      attributes: ["divisor-count", "divisor-sum", "aliquot-sum"],
    });
    expect(
      within(screen.getByRole("group", { name: "Select" })).getByRole(
        "button",
        {
          name: "Divisor count",
        },
      ),
    ).toBeDefined();
  });

  const DEFAULTS = ["divisor-count", "divisor-sum", "aliquot-sum"];

  it.each([
    ["by-parity", undefined, DEFAULTS],
    ["digit-sums", undefined, ["digit-sum"]],
    ["digit-sums", { attributes: ["repetend-length"] }, undefined],
  ])(
    "selects as %s does under the choice %j, writing none of its own",
    async (view, selecting, fallback) => {
      const api = serveNumbersApi();
      const onChange = vi.fn<(next: QueryState) => void>();
      const value: QueryState = {
        display: [],
        layout: "table",
        open: { "parity/even": 1, "parity/even>size/large": 1 },
        viewing: { view },
        ...(selecting && { selecting }),
      };
      render(
        <NumbersPage
          catalog={CATALOG}
          onChange={onChange}
          value={value}
        />,
        {
          wrapper: RouterWrapper,
        },
      );

      await press("odd");
      await screen.findByRole("rowheader", { name: "4" });

      expect(api.numbersRequests[0]?.query.selecting?.attributes).toStrictEqual(
        selecting?.attributes ?? fallback,
      );
      expect(onChange.mock.lastCall?.[0].selecting).toStrictEqual(selecting);
    },
  );

  it("shows a view's own sort, and keeps it as the numbers' is reversed", async () => {
    serveNumbersApi();
    const onChange = vi.fn<(next: QueryState) => void>();
    render(
      <NumbersPage
        catalog={CATALOG}
        onChange={onChange}
        value={{
          display: [],
          layout: "table",
          viewing: { view: "biggest-first" },
        }}
      />,
      { wrapper: RouterWrapper },
    );
    const sort = within(screen.getByRole("group", { name: "Sort" }));

    expect(
      sort
        .getAllByRole("button", { name: /^Sorted by/u })
        .map((button) => button.getAttribute("aria-label")),
    ).toStrictEqual([
      "Sorted by Count, descending",
      "Sorted by Number, ascending",
    ]);

    fireEvent.click(
      sort.getByRole("button", { name: "Sorted by Number, ascending" }),
    );
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Descending" }),
    );

    expect(onChange.mock.lastCall?.[0].sorting).toStrictEqual({
      facets: [
        { field: "count", order: "DESCENDING" },
        { field: "value", order: "DESCENDING" },
      ],
    });
  });

  it("draws no attribute for an empty selection", async () => {
    const api = serveNumbersApi();
    renderPage({ layout: "list", selecting: { attributes: [] } });

    await screen.findByRole("link", { name: "4" });

    expect(api.numbersRequests[0]?.query.selecting).toStrictEqual({
      attributes: [],
    });
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toStrictEqual(["2", "3", "4"]);
  });

  it("opens on a custom view by number ascending, its strips without icons", () => {
    serveNumbersApi();
    renderPage(NESTED);

    expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
      "ViewCustom",
    );
    expect(
      screen.getByRole("button", { name: "Sorted by Number, ascending" }),
    ).toBeDefined();

    for (const strip of screen.getAllByTestId("query-strip")) {
      expect(
        within(strip).getAllByRole("button")[0]?.querySelector("svg"),
      ).toBeNull();
    }
  });

  it("nests headings and numbers as rows of the one table", async () => {
    serveNumbersApi();
    renderPage({ ...NESTED, selecting: { attributes: [] } });

    await press("odd");
    await press("large");
    await screen.findByRole("rowheader", { name: "4" });

    expect(screen.getAllByRole("table")).toHaveLength(1);
    expect(rowTexts()).toStrictEqual([
      "OpenNumber",
      "even 5",
      "odd 4",
      "large 5",
      "2",
      "3",
      "4",
      "small 4",
    ]);

    const odd = await findHeading("odd");
    const nested = await findHeading("large");

    expect(odd.getAttribute("aria-expanded")).toBe("true");
    expect(
      [odd, nested].map((caret) => {
        const name = caret.closest("tr")?.querySelector("th");

        return [name?.colSpan, name?.style.paddingInlineStart];
      }),
    ).toStrictEqual([
      [1, "0.5rem"],
      [1, "2rem"],
    ]);
  });

  it("shows loading and failing as rows", async () => {
    const api = serveNumbersApi();
    api.fail("Down.", "INTERNAL");
    renderPage(NESTED);

    expect(screen.getByLabelText("Loading")).toBeDefined();
    expect(document.querySelector("tr[data-skeleton]")).not.toBeNull();
    await expect(
      screen.findByText("Down.").then((text) => text.closest("tr")),
    ).resolves.not.toBeNull();
  });

  it("pages a heading with a row named after it", async () => {
    const api = serveNumbersApi();
    api.totals.numbers = 60;
    renderPage({ grouping: { facets: ["parity"] } });

    await press("even");
    const pager = await screen.findByRole("group", { name: "even pager" });

    expect(pager.closest("td")?.getAttribute("colspan")).toBe("4");

    fireEvent.click(within(pager).getByRole("button", { name: "Next page" }));

    await screen.findByRole("button", { name: "even 51 to 60 of 60" });
    await waitFor(() => {
      expect(api.numbersRequests.at(-1)?.query).toMatchObject({
        pagination: { page: 2, size: 50 },
        path: ["parity/even"],
      });
    });
  });

  it("changes every facet's page size from a heading's pager", async () => {
    const api = serveNumbersApi();
    api.totals.numbers = 120;
    renderPage({
      grouping: { facets: ["parity"] },
      open: { "parity/even": 2 },
    });

    fireEvent.click(
      await screen.findByRole("button", { name: "even 51 to 100 of 120" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "25" }));

    await screen.findByRole("button", { name: "even 1 to 25 of 120" });
    await waitFor(() => {
      expect(api.numbersRequests.at(-1)?.query.pagination).toStrictEqual({
        page: 1,
        size: 25,
      });
    });
    expect(api.facetRequests.at(-1)?.query.pagination.size).toBe(25);
  });

  it("lets a reader back from a page past the last", async () => {
    const api = serveNumbersApi();
    api.totals.numbers = 60;
    renderPage({
      grouping: { facets: ["parity"] },
      open: { "parity/even": 3 },
    });

    fireEvent.click(
      within(
        await screen.findByRole("group", { name: "even pager" }),
      ).getByRole("button", {
        name: "Previous page",
      }),
    );

    await expect(
      screen.findByRole("button", { name: "even 51 to 60 of 60" }),
    ).resolves.toBeDefined();
  });

  it("nests cards, each pager at the bottom of its own", async () => {
    const api = serveNumbersApi();
    api.totals.numbers = 60;
    renderPage({ ...NESTED, layout: "list" });

    await press("odd");
    await press("large");
    const pager = await screen.findByRole("group", { name: "large pager" });
    const cards = screen.getAllByTestId("heading-item");
    const odd = cards.find((card) => card.textContent.startsWith("odd"));

    expect(screen.queryByRole("table")).toBeNull();
    expect(odd?.textContent).toContain("large");
    expect(odd?.contains(pager)).toBe(true);
    expect(screen.queryByRole("group", { name: "odd pager" })).toBeNull();
  });

  it("opens every drawn heading of a facet, reading no other", async () => {
    const api = serveNumbersApi();
    renderPage(NESTED);
    await findHeading("even");

    await choose("Size", "Expand all");
    await settleGraphqlMockServer();

    // Size's headings are not drawn, so there is nothing to open.
    expect(api.facetRequests).toHaveLength(1);
    expect(api.numbersRequests).toHaveLength(0);

    await choose("Parity", "Expand all");

    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /^large /u })).toHaveLength(
        2,
      );
    });
    await settleGraphqlMockServer();
    expect(api.numbersRequests).toHaveLength(0);

    await choose("Size", "Expand all");

    await waitFor(() => {
      expect(api.numbersRequests).toHaveLength(4);
    });
  });

  it("closes every heading of a facet, and what they hold", async () => {
    serveNumbersApi();
    renderPage({
      ...NESTED,
      open: { "parity/odd": 1, "parity/odd>size/large": 1 },
    });
    await screen.findByRole("rowheader", { name: "4" });

    await choose("Size", "Collapse all");

    await waitFor(() => {
      expect(screen.queryByRole("rowheader", { name: "4" })).toBeNull();
    });
    const odd = await findHeading("odd");

    expect(odd.getAttribute("aria-expanded")).toBe("true");

    await choose("Parity", "Collapse all");

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /^large /u })).toBeNull();
    });
  });

  it("closes a heading whose group under it is removed", async () => {
    const api = serveNumbersApi();
    renderPage(NESTED);
    await press("odd");
    await press("large");
    await screen.findByRole("rowheader", { name: "4" });

    await choose("Size", "Remove");
    await settleGraphqlMockServer();

    const odd = await findHeading("odd");

    expect(odd.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("rowheader", { name: "4" })).toBeNull();
    expect(api.numbersRequests).toHaveLength(1);
    expect(api.facetRequests.at(-1)?.query).not.toHaveProperty("path");
  });

  it("reads nothing for an open heading that is not drawn", async () => {
    const api = serveNumbersApi();
    renderPage({
      grouping: { facets: ["parity"] },
      open: { "parity/gone": 1, "size/large": 2 },
    });

    await findHeading("even");
    await settleGraphqlMockServer();

    expect(api.facetRequests).toHaveLength(1);
    expect(api.numbersRequests).toHaveLength(0);
  });

  it("does not read again as a heading reopens", async () => {
    const api = serveNumbersApi();
    renderPage(NESTED);
    await press("odd");
    await press("large");
    await screen.findByRole("rowheader", { name: "4" });

    await press("odd");
    await press("odd");
    await press("large");
    await screen.findByRole("rowheader", { name: "4" });
    await settleGraphqlMockServer();

    expect(api.facetRequests).toHaveLength(2);
    expect(api.numbersRequests).toHaveLength(1);
  });

  it.each([
    [{ selecting: { attributes: ["gone"] } }, "field"],
    [{ grouping: { facets: ["gone"] } }, "group"],
    [
      {
        filtering: {
          rules: [
            {
              field: "gone",
              operator: "BETWEEN" as const,
              values: ["1", ""],
            },
          ],
        },
      },
      "field",
    ],
    [
      {
        filtering: {
          rules: [{ field: "gone", operator: "IS" as const, values: ["x"] }],
        },
      },
      "group",
    ],
    [
      {
        sorting: {
          facets: [{ field: "Gone", order: "ASCENDING" as const }],
        },
      },
      "field",
    ],
  ])(
    "names a slug the catalog lacks, reading nothing: %j",
    async (state, kind) => {
      const api = serveNumbersApi();
      renderPage(state);

      await expect(
        screen.findByText(
          new RegExp(String.raw`^No ${kind} is named gone\.$`, "iu"),
        ),
      ).resolves.toBeDefined();
      await settleGraphqlMockServer();

      expect(api.facetRequests).toHaveLength(0);
      expect(api.numbersRequests).toHaveLength(0);
    },
  );

  it("offers the way back from a slug the catalog lacks", async () => {
    serveNumbersApi();
    renderPage({ selecting: { attributes: ["gone"] } });

    await expect(
      screen.findByRole("link", { name: "Back to the defaults" }),
    ).resolves.toHaveProperty("pathname", "/");
    expect(screen.getByText("Not found")).toBeDefined();
    expect(screen.queryByTestId("query-results")).toBeNull();
  });

  it.each([
    ["NOT_FOUND", "Not found", 1],
    ["INTERNAL", "The numbers could not be read", 0],
  ])("says a read that failed with %s is: %s", async (code, title, links) => {
    serveNumbersApi().fail("Down.", code);
    renderPage();

    await expect(screen.findByText(title)).resolves.toBeDefined();
    expect(
      screen.queryAllByRole("link", { name: "Back to the defaults" }),
    ).toHaveLength(links);
    expect(screen.getByRole("button", { name: "Try again" })).toBeDefined();
  });

  it("says when there is nothing to show", async () => {
    const api = serveNumbersApi();
    api.totals.numbers = 0;
    renderPage();

    await expect(screen.findByText("No results")).resolves.toBeDefined();
  });

  it("says aloud that no more headings can be opened", async () => {
    serveNumbersApi();
    renderPage({
      grouping: { facets: ["parity"] },
      open: { [`size/${"x".repeat(5960)}`]: 1 },
    });

    await press("even");

    await waitFor(() => {
      expect(
        screen
          .getAllByRole("status")
          .map((status) => status.textContent)
          .filter(Boolean),
      ).toStrictEqual(["Too many headings are open. Close some to open more."]);
    });
    const even = await findHeading("even");

    expect(even.getAttribute("aria-expanded")).toBe("false");
  });

  it("clears the total while a changed query loads or after it fails", async () => {
    const api = serveNumbersApi();
    api.totals.numbers = 60;
    const value: QueryState = { display: [], layout: "list" };
    const page = (next: QueryState): ReactNode => (
      <NumbersPage
        catalog={CATALOG}
        onChange={vi.fn<(changed: QueryState) => void>()}
        value={next}
      />
    );
    const view = render(page(value), { wrapper: RouterWrapper });
    await screen.findByRole("button", { name: /1 to 50 of 60/u });
    const release = api.hold();

    view.rerender(page({ ...value, pagination: { page: 2, size: 50 } }));

    // A page turn of the same query keeps the total.
    expect(
      screen.getByRole("button", { name: /51 to 60 of 60/u }),
    ).toBeDefined();

    api.fail("Down.", "INTERNAL");
    view.rerender(
      page({
        ...value,
        sorting: { facets: [{ field: "value", order: "ASCENDING" }] },
      }),
    );

    expect(screen.queryByRole("button", { name: /of 60/u })).toBeNull();

    release();
    await screen.findByText("Down.");

    expect(screen.queryByRole("button", { name: /of 60/u })).toBeNull();
  });

  it("tells a changed query's total though it equals the last", async () => {
    const api = serveNumbersApi();
    api.totals.numbers = 60;
    renderPage({
      layout: "list",
      selecting: { attributes: ["digit-sum"] },
    });
    await screen.findByRole("button", { name: /1 to 50 of 60/u });

    fireEvent.click(
      within(screen.getByRole("group", { name: "Select" })).getByRole(
        "button",
        {
          name: "Digit sum",
        },
      ),
    );
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));
    await settleGraphqlMockServer();

    await expect(
      screen.findByRole("button", { name: /1 to 50 of 60/u }),
    ).resolves.toBeDefined();
  });

  it.each([
    [
      "a heading low on the top page",
      { facets: ["parity"] },
      { "parity/h29": 1 },
      ["h29"],
    ],
    [
      "one low on its parent's page",
      { facets: ["parity", "size"] },
      { "parity/h29": 1, "parity/h29>size/h40": 1 },
      ["h29", "h40"],
    ],
  ])(
    "keeps %s drawn and in view at a smaller page",
    async (_what, grouping, open, names) => {
      const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");
      onTestFinished(() => {
        scrollIntoView.mockRestore();
      });
      const api = serveNumbersApi();
      api.headingCounts = { parity: 120, size: 120 };
      api.totals.numbers = 120;
      renderPage({ grouping, layout: "list", open });
      // Each facet is read after the one above it, so wait for them all.
      await settleGraphqlMockServer();

      fireEvent.click(
        await screen.findByRole("button", {
          name: `${names.at(-1)} 1 to 50 of 120`,
        }),
      );
      fireEvent.click(await screen.findByRole("button", { name: "25" }));
      await settleGraphqlMockServer();

      await screen.findByRole("button", {
        name: `${names.at(-1)} 1 to 25 of 120`,
      });

      const headings = await Promise.all(
        names.map(async (name) =>
          screen.findByRole("button", {
            expanded: true,
            name: new RegExp(`^${name} `, "u"),
          }),
        ),
      );
      await vi.waitFor(() => {
        expect(scrollIntoView.mock.contexts.at(-1)).toBe(headings.at(-1));
      });

      expect(scrollIntoView).toHaveBeenLastCalledWith({ block: "nearest" });
    },
  );
});
