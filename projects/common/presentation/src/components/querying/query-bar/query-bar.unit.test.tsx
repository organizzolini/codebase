import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Star } from "lucide-react";
import { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FilterStrip } from "./components/arrangement-strips/components/filter-strip/filter-strip";
import { GroupStrip } from "./components/arrangement-strips/components/group-strip/group-strip";
import { SortStrip } from "./components/arrangement-strips/components/sort-strip/sort-strip";
import { SAMPLE_ATTRIBUTES } from "./components/attribute-menu/attribute-menu.fixtures";
import { PageStrip } from "./components/page-strip/page-strip";
import { DisplayStrip } from "./components/presentation-strips/components/display-strip/display-strip";
import { LayoutStrip } from "./components/presentation-strips/components/layout-strip/layout-strip";
import { SelectStrip } from "./components/presentation-strips/components/select-strip/select-strip";
import { ViewStrip } from "./components/presentation-strips/components/view-strip/view-strip";
import { QueryBar } from "./query-bar";
import {
  CATALOG,
  EMPTY_QUERY,
  FULL_QUERY,
  NESTED_CATALOG,
  SEARCH_CATALOG,
} from "./query-bar.fixtures";
import { toQueryInput } from "./query-bar.utilities";

import type { QueryBarProperties } from "./query-bar";
import type {
  AttributeCatalog,
  QueryCatalog,
  QueryFilterRule,
  QueryState,
} from "./query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** Another strip folded beside each, which unfolding leaves. */
const OTHER_STRIP = {
  filter: "sort",
  group: "sort",
  select: "sort",
  sort: "filter",
} as const;

/** The full query, returned to page 1. */
const FIRST_PAGE_QUERY: QueryState = {
  ...FULL_QUERY,
  pagination: { page: 1, size: 25 },
};

/** The strips' titles, in the order they are drawn. */
const STRIP_TITLES = [
  "Layout",
  "Display",
  "View",
  "Select",
  "Group",
  "Sort",
  "Filter",
  "Page",
];

// 🔐 Private Functions

/** The query the one change handed over. */
function changed(onChange: (next: QueryState) => void): QueryState {
  expect(onChange).toHaveBeenCalledTimes(1);

  return nth(nth(vi.mocked(onChange).mock.calls, 0), 0);
}

/** Opens a facet's actions and presses one of them. */
async function choose(
  strip: string,
  facet: string,
  option: string,
): Promise<void> {
  await openOptions(strip, facet);
  fireEvent.click(screen.getByRole("menuitem", { name: option }));
}

/** Whether a tree's row is disabled. */
async function isDisabled(name: RegExp): Promise<boolean> {
  const row = await screen.findByRole("treeitem", { name });

  return row.getAttribute("aria-disabled") === "true";
}

/** The bar over a query it keeps, as a caller does. */
function Kept(
  properties: Readonly<{ catalog?: QueryCatalog; initial: QueryState }>,
): ReactNode {
  const { catalog = CATALOG, initial } = properties;
  const [value, setValue] = useState(initial);

  return (
    <QueryBar
      catalog={catalog}
      onChange={setValue}
      value={value}
    />
  );
}

/** The item at an index, which the test has already shown is there. */
function nth<T>(items: readonly T[], index: number): T {
  const item = items[index];

  if (item === undefined) {
    throw new Error(`Nothing at ${index}`);
  }

  return item;
}

/** Opens a facet's menu and returns its tree; Select's is under Replace. */
async function openFacet(strip: string, name: string): Promise<HTMLElement> {
  pressButton(strip, name);

  if (strip === "Select") {
    fireEvent.click(await screen.findByRole("menuitem", { name: "Replace…" }));
  }

  return screen.findByRole("tree");
}

/** Opens a strip's menu and returns its tree. */
async function openMenu(strip: string): Promise<HTMLElement> {
  fireEvent.click(
    nth(
      within(screen.getByRole("group", { name: strip })).getAllByRole("button"),
      0,
    ),
  );

  return screen.findByRole("tree");
}

/** Opens a facet's actions: from Select's names, from the others' ellipsis. */
async function openOptions(strip: string, facet: string): Promise<HTMLElement> {
  pressButton(strip, strip === "Select" ? facet : `${facet} options`);

  return screen.findByRole("menu");
}

/** Presses a row of an open tree, by the start of its name. */
function press(tree: HTMLElement, name: RegExp | string): void {
  fireEvent.click(within(tree).getByRole("treeitem", { name }));
}

/** Presses a button of a strip, by its name. */
function pressButton(strip: string, name: string): void {
  fireEvent.click(
    within(screen.getByRole("group", { name: strip })).getByRole("button", {
      name,
    }),
  );
}

/** Renders the bar over a query and returns what its changes call. */
function renderBar(
  value: QueryState,
  { catalog = CATALOG }: { catalog?: QueryCatalog } = {},
): (next: QueryState) => void {
  const onChange = vi.fn<(next: QueryState) => void>();

  render(
    <QueryBar
      catalog={catalog}
      onChange={onChange}
      value={value}
    />,
  );

  return onChange;
}

/** The button of a sort level, by its name and order. */
function sortedBy(name: string): HTMLElement | null {
  return screen.queryByRole("button", { name: `Sorted by ${name}` });
}

/** Takes the Size fields over a default sort, giving what's written. */
async function takeSize(
  offered: Partial<QueryCatalog>,
): Promise<QueryState["sorting"]> {
  const onChange = renderBar(EMPTY_QUERY, {
    catalog: {
      ...NESTED_CATALOG,
      defaultSort: { field: "digits", order: "DESCENDING" },
      ...offered,
    },
  });
  const tree = await openMenu("Sort");

  fireEvent.click(within(tree).getByRole("button", { name: "Size options" }));
  fireEvent.click(
    await screen.findByRole("menuitemcheckbox", {
      name: "Sort by children",
    }),
  );

  return changed(onChange).sorting;
}

const RULES: QueryState["filtering"] = {
  rules: [
    { field: "parity", operator: "IS", values: ["even"] },
    { field: "digits", operator: "BETWEEN", values: ["", ""] },
  ],
};

/** Opens the Display strip's menu, giving its compact row. */
async function openDisplayMenu(): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name: "Display" }));

  return await screen.findByRole("treeitem", {
    name: /^Compact query controls/,
  });
}

/** Opens the list of the rest, and one of its entries. */
async function openEntry(label: string): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name: / more: / }));
  const list = await screen.findByTestId("sheet-rest");
  const entry = list.querySelector<HTMLElement>(`[data-entry="${label}"]`);
  fireEvent.click(entry ?? list);

  return screen.getByTestId("sheet-rest");
}

/** The labels of the rest, as its button says them. */
function rest(): null | string {
  return screen
    .getByRole("button", { name: / more: / })
    .getAttribute("aria-label");
}

describe(QueryBar, () => {
  it("draws the eight strips in order", () => {
    renderBar(EMPTY_QUERY);

    expect(
      screen
        .getAllByTestId("query-strip")
        .map((strip) => strip.getAttribute("aria-label")),
    ).toStrictEqual(STRIP_TITLES);
  });

  it("draws an old catalog as before on a phone and when compact", () => {
    const value = { ...EMPTY_QUERY, display: ["compact"] };
    const bar = (
      <QueryBar
        catalog={CATALOG}
        onChange={vi.fn<() => void>()}
        value={value}
      />
    );
    const desktop = render(bar).container.innerHTML.replaceAll(/_r_\w+_/g, "");
    cleanup();
    vi.stubGlobal("innerWidth", 390);
    const phone = render(bar).container.innerHTML.replaceAll(/_r_\w+_/g, "");
    vi.unstubAllGlobals();

    expect(phone).toBe(desktop);
    expect(screen.queryByTestId("query-sheet")).toBeNull();
    expect(screen.getAllByTestId("query-strip").length).toBeGreaterThan(5);
  });

  describe("strip icons", () => {
    /** The openers that draw an icon, of a bar with these icons. */
    const drawnWith = (icons?: QueryBarProperties["icons"]): string[] => {
      render(
        <QueryBar
          catalog={CATALOG}
          icons={icons}
          onChange={() => {}}
          value={EMPTY_QUERY}
        />,
      );

      return STRIP_TITLES.filter(
        (name) =>
          screen.getByRole("button", { name }).querySelector("svg") !== null,
      );
    };

    it("draws one in every opener by default", () => {
      expect(drawnWith()).toStrictEqual(STRIP_TITLES);
    });

    it("draws none when told so", () => {
      expect(drawnWith(false)).toStrictEqual([]);
    });

    it("draws the one given in place of a strip's own, and none for null", () => {
      expect(drawnWith({ group: Star, sort: null })).toStrictEqual(
        STRIP_TITLES.filter((title) => title !== "Sort"),
      );
      expect(
        screen
          .getByRole("button", { name: "Group" })
          .querySelector(".lucide-star"),
      ).not.toBeNull();
    });
  });

  it("names the view Custom while none is picked", async () => {
    const onChange = renderBar(EMPTY_QUERY);

    press(await openFacet("View", "Custom"), /^Custom/);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("clears the picked view by picking Custom", async () => {
    const onChange = renderBar(FULL_QUERY);
    const { viewing: _viewing, ...withoutView } = FIRST_PAGE_QUERY;

    press(await openMenu("View"), /^Custom/);

    expect(changed(onChange)).toStrictEqual(withoutView);
  });

  describe("relevance", () => {
    const catalog: QueryCatalog = {
      ...SEARCH_CATALOG,
      defaultSort: { field: "digits", order: "ASCENDING" },
    };
    const scored: QueryState = {
      ...EMPTY_QUERY,
      filtering: {
        rules: [{ field: "title", operator: "MATCHES", values: ["am"] }],
      },
    };
    it("is the default, best first, while a scored rule has a value", () => {
      renderBar(scored, { catalog });

      expect(sortedBy("Relevance, descending")).not.toBeNull();
      expect(sortedBy("Digits, ascending")).toBeNull();
    });

    it("is not offered, nor drawn from a link, without one", async () => {
      renderBar(
        {
          ...EMPTY_QUERY,
          sorting: {
            levels: [{ field: "relevance", order: "DESCENDING" }],
          },
        },
        { catalog },
      );

      expect(sortedBy("Digits, ascending")).not.toBeNull();
      expect(
        within(await openMenu("Sort")).queryByRole("treeitem", {
          name: /^Relevance/,
        }),
      ).toBeNull();
    });

    it("gives way to a pick, the catalog's default included", async () => {
      const onChange = renderBar(scored, { catalog });

      press(await openMenu("Sort"), /^Digits/);

      expect(changed(onChange).sorting?.levels).toStrictEqual([
        { field: "digits", order: "ASCENDING" },
      ]);
    });

    it("is added best first", async () => {
      const onChange = renderBar(
        {
          ...scored,
          sorting: { levels: [{ field: "parity", order: "ASCENDING" }] },
        },
        { catalog },
      );

      press(await openMenu("Sort"), /^Relevance/);

      expect(changed(onChange).sorting?.levels).toStrictEqual([
        { field: "parity", order: "ASCENDING" },
        { field: "relevance", order: "DESCENDING" },
      ]);
    });

    it("replaces a level from its facet best first", async () => {
      const onChange = renderBar(
        {
          ...scored,
          sorting: { levels: [{ field: "parity", order: "ASCENDING" }] },
        },
        { catalog },
      );

      press(
        await openFacet("Sort", "Sorted by Parity, ascending"),
        /^Relevance/,
      );

      expect(changed(onChange).sorting?.levels).toStrictEqual([
        { field: "relevance", order: "DESCENDING" },
      ]);
    });

    it("is not drawn beside another level, which leaves it unapplied", () => {
      renderBar(
        {
          ...scored,
          sorting: { levels: [{ field: "parity", order: "ASCENDING" }] },
        },
        { catalog: { ...catalog, exclusiveSorts: [["relevance", "title"]] } },
      );

      expect(sortedBy("Parity, ascending")).not.toBeNull();
      expect(sortedBy("Relevance, descending")).toBeNull();
    });

    it("keeps its place when chosen before another level", () => {
      renderBar(
        {
          ...scored,
          sorting: {
            levels: [
              { field: "relevance", order: "DESCENDING" },
              { field: "parity", order: "ASCENDING" },
            ],
          },
        },
        { catalog: { ...catalog, exclusiveSorts: [["relevance", "title"]] } },
      );

      expect(
        within(screen.getByRole("group", { name: "Sort" }))
          .getAllByRole("button", { name: /^Sorted by/ })
          .map((button) => button.getAttribute("aria-label")),
      ).toStrictEqual([
        "Sorted by Relevance, descending",
        "Sorted by Parity, ascending",
      ]);
    });

    it("returns once a chosen sort is cleared", async () => {
      render(
        <Kept
          catalog={catalog}
          initial={{
            ...scored,
            sorting: { levels: [{ field: "parity", order: "ASCENDING" }] },
          }}
        />,
      );

      expect(sortedBy("Relevance, descending")).toBeNull();

      await choose("Sort", "Parity", "Remove");

      expect(sortedBy("Relevance, descending")).not.toBeNull();
    });

    it("orders a grouped query with a search, unsent", () => {
      const grouped = { ...scored, grouping: { levels: ["parity"] } };

      renderBar(grouped, { catalog });

      expect(sortedBy("Relevance, descending")).not.toBeNull();
      expect(toQueryInput(grouped)).toMatchObject({
        filtering: { root: { and: [{ condition: { operator: "MATCHES" } }] } },
        grouping: { levels: ["parity"] },
      });
      expect(toQueryInput(grouped)).not.toHaveProperty("sorting");
    });

    it("leaves with the last scored filter, and the default returns", async () => {
      render(
        <Kept
          catalog={catalog}
          initial={{
            ...scored,
            sorting: {
              levels: [{ field: "relevance", order: "ASCENDING" }],
            },
          }}
        />,
      );

      await choose("Filter", "Title", "Remove");

      expect(sortedBy("Digits, ascending")).not.toBeNull();
    });
  });

  describe("the default sort", () => {
    const catalog: QueryCatalog = {
      ...CATALOG,
      defaultSort: { field: "digits", order: "ASCENDING" },
    };
    const renderSort = (
      value: QueryState = EMPTY_QUERY,
      offered: QueryCatalog = catalog,
    ): ((next: QueryState) => void) => {
      const onChange = vi.fn<(next: QueryState) => void>();

      render(
        <QueryBar
          catalog={offered}
          onChange={onChange}
          value={value}
        />,
      );

      return onChange;
    };

    it("is a facet while the query sorts by nothing, and cannot be removed", async () => {
      renderSort();

      expect(
        screen.getByRole("button", { name: "Sorted by Digits, ascending" }),
      ).toBeDefined();

      fireEvent.click(screen.getByRole("button", { name: "Digits options" }));
      const remove = await screen.findByRole("menuitem", { name: "Remove" });

      expect(remove.getAttribute("aria-disabled")).toBe("true");
    });

    it("gives way to a sort of the query's own", () => {
      renderSort({
        ...EMPTY_QUERY,
        sorting: { levels: [{ field: "parity", order: "ASCENDING" }] },
      });

      expect(
        screen.queryByRole("button", { name: "Sorted by Digits, ascending" }),
      ).toBeNull();
    });

    it("becomes the query's own when reversed", async () => {
      const onChange = renderSort();

      await choose("Sort", "Digits", "Descending");

      expect(changed(onChange).sorting?.levels).toStrictEqual([
        { field: "digits", order: "DESCENDING" },
      ]);
    });

    it("is replaced by a pick from the menu, not sorted by before it", async () => {
      const onChange = renderSort();

      press(await openMenu("Sort"), /^Parity/);

      expect(changed(onChange).sorting?.levels).toStrictEqual([
        { field: "parity", order: "ASCENDING" },
      ]);
    });

    it("is replaced from its facet", async () => {
      const onChange = renderSort();

      press(await openFacet("Sort", "Sorted by Digits, ascending"), /^Parity/);

      expect(changed(onChange).sorting?.levels).toStrictEqual([
        { field: "parity", order: "ASCENDING" },
      ]);
    });

    describe("beside a sort that does not replace it", () => {
      const beside: QueryCatalog = {
        ...catalog,
        exclusiveSorts: [["digits", "parity"]],
        sorts: [{ name: "Count", slug: "count" }],
      };
      const counted: QueryState = {
        ...EMPTY_QUERY,
        sorting: { levels: [{ field: "count", order: "DESCENDING" }] },
      };

      it("stands, and is not written as the other is picked", async () => {
        const onChange = renderSort(EMPTY_QUERY, beside);

        press(await openMenu("Sort"), /^Count/);

        expect(changed(onChange).sorting?.levels).toStrictEqual([
          { field: "count", order: "ASCENDING" },
        ]);
      });

      it("is drawn after it, and keeps it when reversed", async () => {
        const onChange = renderSort(counted, beside);

        expect(
          within(screen.getByRole("group", { name: "Sort" }))
            .getAllByRole("button", { name: /^Sorted by/ })
            .map((button) => button.textContent),
        ).toStrictEqual(["Count", "Digits"]);

        await choose("Sort", "Digits", "Descending");

        expect(changed(onChange).sorting?.levels).toStrictEqual([
          { field: "count", order: "DESCENDING" },
          { field: "digits", order: "DESCENDING" },
        ]);
      });

      it("cannot be removed when the query names it", async () => {
        renderSort(
          {
            ...EMPTY_QUERY,
            sorting: { levels: [{ field: "digits", order: "ASCENDING" }] },
          },
          beside,
        );

        fireEvent.click(screen.getByRole("button", { name: "Digits options" }));

        const remove = await screen.findByRole("menuitem", { name: "Remove" });

        expect(remove.getAttribute("aria-disabled")).toBe("true");
      });
    });

    it("keeps a level equal to it that another precedes", () => {
      renderSort({
        ...EMPTY_QUERY,
        sorting: {
          levels: [
            { field: "parity", order: "ASCENDING" },
            { field: "digits", order: "ASCENDING" },
          ],
        },
      });

      expect(
        screen.getByRole("button", { name: "Sorted by Digits, ascending" }),
      ).toBeDefined();
    });

    it("changes nothing when unpicked", async () => {
      const onChange = renderSort();

      press(await openMenu("Sort"), /^Digits/);

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  it("emits the layout and leaves the other slices alone", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openMenu("Layout"), "Cards");

    expect(changed(onChange)).toStrictEqual({ ...FULL_QUERY, layout: "cards" });
  });

  it("emits a view, then clears it by picking it again", async () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const { rerender } = render(
      <QueryBar
        catalog={CATALOG}
        onChange={onChange}
        value={EMPTY_QUERY}
      />,
    );

    press(await openMenu("View"), "Detail");

    expect(onChange).toHaveBeenLastCalledWith({
      ...EMPTY_QUERY,
      viewing: { view: "detail" },
    });

    rerender(
      <QueryBar
        catalog={CATALOG}
        onChange={onChange}
        value={{ ...EMPTY_QUERY, viewing: { view: "detail" } }}
      />,
    );
    press(await openMenu("View"), "Detail");

    expect(onChange).toHaveBeenLastCalledWith(EMPTY_QUERY);
  });

  it("clears the picked view", async () => {
    const onChange = renderBar(FULL_QUERY);
    const { viewing: _viewing, ...withoutView } = FIRST_PAGE_QUERY;

    press(await openMenu("View"), "Overview");

    expect(changed(onChange)).toStrictEqual(withoutView);
  });

  it("clears the view by picking it again from its facet", async () => {
    const onChange = renderBar(FULL_QUERY);
    const { viewing: _viewing, ...withoutView } = FIRST_PAGE_QUERY;

    press(await openFacet("View", "Overview"), "Overview");

    expect(changed(onChange)).toStrictEqual(withoutView);
  });

  it("changes the layout from its facet", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openFacet("Layout", "Table"), "Cards");

    expect(changed(onChange)).toStrictEqual({ ...FULL_QUERY, layout: "cards" });
  });

  it("gives the layout and view facets no ellipsis", () => {
    renderBar(FULL_QUERY);

    expect(screen.queryByRole("button", { name: "Table options" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Overview options" }),
    ).toBeNull();
  });

  it("steps the page and keeps the size", () => {
    const onChange = renderBar(FULL_QUERY);

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));

    expect(onChange).toHaveBeenNthCalledWith(1, {
      ...FULL_QUERY,
      pagination: { page: 4, size: 25 },
    });
    expect(onChange).toHaveBeenNthCalledWith(2, {
      ...FULL_QUERY,
      pagination: { page: 2, size: 25 },
    });
  });

  it("starts at the first page, which has no page before it", () => {
    renderBar(EMPTY_QUERY);

    expect(
      screen
        .getByRole("button", { name: "Previous page" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
    expect(screen.getByText("Page 1")).toBeDefined();
  });

  it("shows the last page and the total, and has no page after the last", () => {
    render(
      <QueryBar
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        total={60}
        value={FULL_QUERY}
      />,
    );

    // FULL_QUERY is on page 3 of 25 rows: 60 rows end on page 3.
    expect(screen.getByText("51 to 60 of 60")).toBeDefined();
    expect(
      screen
        .getByRole("button", { name: "Next page" })
        .getAttribute("aria-disabled"),
    ).toBe("true");
  });

  it("keeps the next page open while rows remain after this one", () => {
    render(
      <QueryBar
        catalog={CATALOG}
        onChange={vi.fn<(next: QueryState) => void>()}
        total={76}
        value={FULL_QUERY}
      />,
    );

    expect(screen.getByText("51 to 75 of 76")).toBeDefined();
    expect(screen.getByRole("button", { name: "Next page" })).toHaveProperty(
      "disabled",
      false,
    );
  });

  it("sets the page size and returns to the first page", async () => {
    const onChange = renderBar(FULL_QUERY);

    pressButton("Page", "Page");
    fireEvent.click(await screen.findByRole("button", { name: "100" }));

    expect(changed(onChange)).toStrictEqual({
      ...FULL_QUERY,
      pagination: { page: 1, size: 100 },
    });
  });

  it("selects fields and tags, keeping what is selected", async () => {
    const onChange = renderBar(FULL_QUERY);
    const tree = await openMenu("Select");

    press(tree, /^Tags/);
    press(tree, "Square");

    expect(changed(onChange)).toStrictEqual({
      ...FULL_QUERY,
      selecting: { attributes: ["digits", "prime", "square"] },
    });
  });

  it("replaces a selected field from its facet, offering no other pick", async () => {
    const onChange = renderBar(FULL_QUERY);
    const tree = await openFacet("Select", "Digits");

    press(tree, /^Fields/);
    press(tree, /^Parity/);

    expect(changed(onChange)).toStrictEqual({
      ...FULL_QUERY,
      selecting: { attributes: ["parity", "prime"] },
    });

    cleanup();
    renderBar({
      ...FULL_QUERY,
      selecting: { attributes: ["digits", "parity"] },
    });
    const other = await openFacet("Select", "Digits");

    press(other, /^Fields/);

    expect(
      within(other).queryByRole("treeitem", { name: /^Parity/ }),
    ).toBeNull();
  });

  it("replaces a selected tag with a field", async () => {
    const onChange = renderBar(FULL_QUERY);
    const tree = await openFacet("Select", "Prime");

    press(tree, /^Fields/);
    press(tree, /^Parity/);

    expect(changed(onChange).selecting).toStrictEqual({
      attributes: ["digits", "parity"],
    });
  });

  it("keeps an empty selection, meaning none, when the last pick is removed", async () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      selecting: { attributes: ["digits"] },
    });

    await choose("Select", "Digits", "Remove");

    expect(changed(onChange).selecting).toStrictEqual({ attributes: [] });
  });

  it("keeps only one of the selected fields and tags", async () => {
    const onChange = renderBar(FULL_QUERY);

    await choose("Select", "Prime", "Only");

    expect(changed(onChange).selecting).toStrictEqual({
      attributes: ["prime"],
    });
  });

  it("moves a selected field among the fields only", async () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      selecting: { attributes: ["digits", "parity", "prime"] },
    });

    await openOptions("Select", "Parity");

    expect(
      screen
        .getByRole("menuitem", { name: "Move right" })
        .getAttribute("aria-disabled"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("menuitem", { name: "Move left" }));

    expect(changed(onChange).selecting).toStrictEqual({
      attributes: ["parity", "digits", "prime"],
    });
  });

  describe("the metrics", () => {
    const catalog: QueryCatalog = {
      ...CATALOG,
      metrics: [
        { name: "Mean digits", slug: "mean" },
        { name: "Most digits", slug: "most" },
      ],
    };
    const selecting = {
      attributes: ["digits", "prime"],
      metrics: ["mean", "most"],
    };

    it("offers none when the catalog holds none", async () => {
      renderBar(EMPTY_QUERY);

      expect(
        within(await openMenu("Select")).queryByRole("treeitem", {
          name: /^Metrics/,
        }),
      ).toBeNull();
    });

    it("selects one beside the fields and tags", async () => {
      const onChange = renderBar(FULL_QUERY, { catalog });
      const tree = await openMenu("Select");

      press(tree, /^Metrics/);
      press(tree, /^Mean digits/);

      expect(changed(onChange)).toStrictEqual({
        ...FULL_QUERY,
        selecting: { ...selecting, metrics: ["mean"] },
      });
    });

    it("moves one among the metrics only", async () => {
      const onChange = renderBar({ ...FULL_QUERY, selecting }, { catalog });

      await choose("Select", "Most digits", "Move left");

      expect(changed(onChange).selecting).toStrictEqual({
        ...selecting,
        metrics: ["most", "mean"],
      });
    });

    it("keeps them as a field is removed", async () => {
      const onChange = renderBar({ ...FULL_QUERY, selecting }, { catalog });

      await choose("Select", "Digits", "Remove");

      expect(changed(onChange).selecting).toStrictEqual({
        ...selecting,
        attributes: ["prime"],
      });
    });
  });

  it("draws no display strip when the catalog offers no displays", () => {
    renderBar(EMPTY_QUERY, { catalog: { ...CATALOG, displays: [] } });

    expect(screen.queryByRole("group", { name: "Display" })).toBeNull();
  });

  it("groups by the groups picked, outermost first", async () => {
    const onChange = renderBar(FULL_QUERY);

    const tree = await openMenu("Group");

    fireEvent.click(
      within(
        within(tree).getByRole("treeitem", { name: /^Primes/ }),
      ).getByTestId("query-option-box"),
    );

    expect(changed(onChange)).toStrictEqual({
      ...FIRST_PAGE_QUERY,
      grouping: { levels: ["parity", "primes"] },
    });
  });

  it("moves a group level from its ellipsis, returning to the first page", async () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      grouping: { levels: ["parity", "primes"] },
    });

    await choose("Group", "Parity", "Move right");

    expect(changed(onChange)).toStrictEqual({
      ...FIRST_PAGE_QUERY,
      grouping: { levels: ["primes", "parity"] },
    });
  });

  it("removes one of two group levels from its ellipsis", async () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      grouping: { levels: ["parity", "primes"] },
    });

    await choose("Group", "Primes", "Remove");

    expect(changed(onChange)).toStrictEqual({
      ...FIRST_PAGE_QUERY,
      grouping: { levels: ["parity"] },
    });
  });

  it("adds a sort level ascending after the ones it has", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openMenu("Sort"), /^Parity/);

    expect(changed(onChange)).toStrictEqual({
      ...FIRST_PAGE_QUERY,
      sorting: {
        levels: [
          { field: "digits", order: "ASCENDING" },
          { field: "parity", order: "ASCENDING" },
        ],
      },
    });
  });

  it("replaces a sort level's field from its facet, keeping its order", async () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      sorting: { levels: [{ field: "digits", order: "DESCENDING" }] },
    });

    press(await openFacet("Sort", "Sorted by Digits, descending"), /^Parity/);

    expect(changed(onChange)).toStrictEqual({
      ...FIRST_PAGE_QUERY,
      sorting: { levels: [{ field: "parity", order: "DESCENDING" }] },
    });
  });

  it("changes nothing when a facet's own pick is picked again", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openFacet("Sort", "Sorted by Digits, ascending"), /^Digits/);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("reverses only the sort level whose ellipsis asks", async () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      sorting: {
        levels: [
          { field: "digits", order: "ASCENDING" },
          { field: "parity", order: "DESCENDING" },
        ],
      },
    });

    await choose("Sort", "Parity", "Ascending");

    expect(changed(onChange).sorting?.levels).toStrictEqual([
      { field: "digits", order: "ASCENDING" },
      { field: "parity", order: "ASCENDING" },
    ]);
  });

  it("removes a sort level, and drops an empty sort", async () => {
    const onChange = renderBar(FULL_QUERY);
    const { sorting: _sorting, ...withoutSorting } = FIRST_PAGE_QUERY;

    await choose("Sort", "Digits", "Remove");

    expect(changed(onChange)).toStrictEqual(withoutSorting);
  });

  it("offers the catalog's extra sorts, and names them once picked", async () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const catalog = { ...CATALOG, sorts: [{ name: "Count", slug: "count" }] };
    const { rerender } = render(
      <QueryBar
        catalog={catalog}
        onChange={onChange}
        value={EMPTY_QUERY}
      />,
    );

    press(await openMenu("Sort"), /^Count/);

    const sorting = {
      levels: [{ field: "count", order: "ASCENDING" as const }],
    };

    expect(onChange).toHaveBeenLastCalledWith({ ...EMPTY_QUERY, sorting });

    rerender(
      <QueryBar
        catalog={catalog}
        onChange={onChange}
        value={{ ...EMPTY_QUERY, sorting }}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Sorted by Count, ascending" }),
    ).toBeDefined();
  });

  it("toggles display options", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openMenu("Display"), "Compact");

    expect(changed(onChange)).toStrictEqual({
      ...FULL_QUERY,
      display: ["notes", "compact"],
    });
  });

  it("draws no facet for a display option picked", () => {
    renderBar(FULL_QUERY);

    expect(screen.getByRole("group", { name: "Display" }).textContent).toBe(
      "Display",
    );
  });

  it("moves a selected tag among the tags only", async () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      selecting: { attributes: ["digits", "prime", "square"] },
    });

    await choose("Select", "Square", "Move left");

    expect(changed(onChange).selecting).toStrictEqual({
      attributes: ["digits", "square", "prime"],
    });
  });

  it("folds a strip from a facet, without returning to the first page", async () => {
    const onChange = renderBar(FULL_QUERY);

    await choose("Select", "Digits", "Fold");

    expect(changed(onChange)).toStrictEqual({
      ...FULL_QUERY,
      folded: ["select"],
    });
  });

  it.each([
    ["filter", "Filter"],
    ["group", "Group"],
    ["select", "Select"],
    ["sort", "Sort"],
  ] as const)("folds and unfolds the %s strip", (folded, title) => {
    const onChange = renderBar({
      ...FULL_QUERY,
      folded: [folded, OTHER_STRIP[folded]],
    });
    const count = within(screen.getByRole("group", { name: title })).getByRole(
      "button",
      {
        name: new RegExp(`facets?, unfold ${title}$`),
      },
    );

    fireEvent.click(count);

    expect(changed(onChange)).toStrictEqual({
      ...FULL_QUERY,
      folded: [OTHER_STRIP[folded]],
    });
  });

  it("shows an option's note and its links in its menu", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Sort");
    const link = within(tree).getByRole("link", { name: "A000040" });

    expect(within(tree).getByText("How many digits")).toBeDefined();
    expect(link.getAttribute("href")).toBe("https://oeis.org/A000040");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noreferrer");
  });

  it("keeps one row of the tree in the tab order and walks it with the arrow keys", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Select");
    const items = within(tree).getAllByRole("treeitem");
    const fields = nth(items, 0);
    const tags = nth(items, 1);

    expect(fields.tabIndex).toBe(0);
    expect(tags.tabIndex).toBe(-1);

    fireEvent.keyDown(fields, { key: "ArrowDown" });

    expect(document.activeElement).toBe(tags);
    expect(fields.tabIndex).toBe(-1);
    expect(tags.tabIndex).toBe(0);

    fireEvent.keyDown(tags, { key: "ArrowUp" });

    expect(document.activeElement).toBe(fields);
  });

  it("highlights the first row from the search box with Down", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Select");
    const search = screen.getByRole("combobox", { name: "Search Select" });

    fireEvent.keyDown(search, { key: "ArrowDown" });

    expect(search.getAttribute("aria-activedescendant")).toBe(
      nth(within(tree).getAllByRole("treeitem"), 0).id,
    );
  });

  it("opens a branch with Right, enters it with Right, and leaves it with Left", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Select");
    const fields = nth(within(tree).getAllByRole("treeitem"), 0);

    fireEvent.keyDown(fields, { key: "ArrowRight" });

    expect(fields.getAttribute("aria-expanded")).toBe("true");
    expect(within(fields).getByRole("group")).toBeDefined();

    fireEvent.keyDown(fields, { key: "ArrowRight" });
    const digits = within(fields).getByRole("treeitem", { name: /^Digits/ });

    expect(document.activeElement).toBe(digits);

    fireEvent.keyDown(digits, { key: "ArrowLeft" });

    expect(document.activeElement).toBe(fields);

    fireEvent.keyDown(fields, { key: "ArrowLeft" });

    expect(fields.getAttribute("aria-expanded")).toBe("false");
  });

  it("picks the row it is on with Enter or Space, and ignores other keys", async () => {
    const onChange = renderBar(EMPTY_QUERY);
    const tree = await openMenu("Group");
    const parity = nth(within(tree).getAllByRole("treeitem"), 0);

    fireEvent.keyDown(parity, { key: "a" });
    fireEvent.keyDown(parity, { key: "ArrowRight" });
    fireEvent.keyDown(parity, { key: " " });

    expect(changed(onChange)).toStrictEqual({
      ...EMPTY_QUERY,
      grouping: { levels: ["parity"] },
    });
  });

  it("exposes picks as checked in a multi-pick tree and selected in a single-pick one", async () => {
    renderBar(FULL_QUERY);
    const multi = await openMenu("Group");

    expect(multi.getAttribute("aria-multiselectable")).toBe("true");
    expect(
      within(multi)
        .getByRole("treeitem", { name: /^Parity/ })
        .getAttribute("aria-checked"),
    ).toBe("true");

    cleanup();

    renderBar(FULL_QUERY);
    const single = await openMenu("Layout");

    expect(single.getAttribute("aria-multiselectable")).toBeNull();
    expect(
      within(single)
        .getByRole("treeitem", { name: "Table" })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });

  describe("focus across changes", () => {
    it.each([
      {
        initial: {
          sorting: { levels: [{ field: "digits", order: "ASCENDING" }] },
        },
        next: "Sorted by Parity, ascending",
        opener: "Sorted by Digits, ascending",
        pick: ["treeitem", /^Parity/u],
        strip: "Sort",
      },
      {
        initial: { selecting: { attributes: ["digits"] } },
        next: "Parity",
        opener: "Digits",
        pick: ["treeitem", /^Parity/u],
        strip: "Select",
      },
      {
        initial: { filtering: RULES },
        next: "Primes",
        opener: "Parity",
        pick: ["treeitem", /^Primes/u],
        strip: "Filter",
      },
      {
        initial: { filtering: RULES },
        next: "Parity options",
        opener: "Parity options",
        pick: ["menuitem", /Add another/u],
        strip: "Filter",
      },
      {
        initial: { filtering: RULES },
        next: "Digits options",
        opener: "Digits options",
        pick: ["menuitem", /Move left/u],
        strip: "Filter",
      },
    ] as const)(
      "stays on the $strip facet through $opener",
      async ({ initial, next, opener, pick, strip }) => {
        render(<Kept initial={{ ...EMPTY_QUERY, ...initial }} />);
        const group = screen.getByRole("group", { name: strip });
        const button = within(group).getByRole("button", { name: opener });

        button.focus();
        fireEvent.click(button);
        if (strip === "Select") {
          fireEvent.click(
            await screen.findByRole("menuitem", { name: "Replace…" }),
          );
          fireEvent.click(
            await screen.findByRole("treeitem", { name: /^Fields/u }),
          );
        }
        const item = await screen.findByRole(pick[0], { name: pick[1] });
        item.focus();
        fireEvent.click(item);

        await waitFor(() => {
          expect(document.activeElement).toBe(
            nth(within(group).getAllByRole("button", { name: next }), 0),
          );
        });
      },
    );
  });

  describe("at the query's limits", () => {
    const catalog = { ...CATALOG, limits: { filterNodes: 4 } };

    /** Draws the bar, filtered to four parts, and returns its filter strip. */
    function renderFull(rules: readonly QueryFilterRule[]): HTMLElement {
      render(
        <QueryBar
          catalog={catalog}
          onChange={() => {}}
          value={{ ...EMPTY_QUERY, filtering: { rules } }}
        />,
      );

      return screen.getByRole("group", { name: "Filter" });
    }

    const full: QueryFilterRule[] = [
      { field: "parity", operator: "IS", values: ["even", "odd"] },
    ];

    it("disables a value that no longer fits, saying why", async () => {
      const onChange = vi.fn<(next: QueryState) => void>();

      render(
        <QueryBar
          catalog={{ ...CATALOG, limits: { filterNodes: 3 } }}
          onChange={onChange}
          value={{
            ...EMPTY_QUERY,
            filtering: {
              rules: [{ field: "parity", operator: "IS", values: ["even"] }],
            },
          }}
        />,
      );
      pressButton("Filter", "Even");

      await expect(isDisabled(/^Odd/u)).resolves.toBe(true);
      await expect(isDisabled(/^Even/u)).resolves.toBe(false);
      expect(screen.getByRole("status").textContent).toBe(
        "Filter limit reached: 3 parts.",
      );

      fireEvent.click(screen.getByRole("treeitem", { name: /^Odd/u }));

      expect(onChange).not.toHaveBeenCalled();
    });

    it("says nothing while every value fits", async () => {
      renderFull([{ field: "parity", operator: "IS", values: ["even"] }]);
      pressButton("Filter", "Even");

      await expect(isDisabled(/^Odd/u)).resolves.toBe(false);
      expect(screen.getByRole("status").textContent).toBe("");
    });

    it("disables the operator that would add a part", async () => {
      const strip = renderFull([
        { field: "parity", operator: "IS", values: ["even", "odd"] },
      ]);

      fireEvent.click(within(strip).getByRole("button", { name: "is any of" }));

      await expect(isDisabled(/^is none of/u)).resolves.toBe(true);
    });

    it("applies no first bounds once the filter is full", async () => {
      renderFull([
        ...full,
        { field: "digits", operator: "BETWEEN", values: ["", ""] },
      ]);
      pressButton("Filter", "any value");

      await screen.findByTestId("range-panel");

      expect(
        screen.getByRole<HTMLButtonElement>("button", { name: "Apply" })
          .disabled,
      ).toBe(true);
      expect(screen.getByRole("status").textContent).toBe(
        "Filter limit reached: 4 parts.",
      );
    });

    it("disables the filters that cannot narrow a grouping", async () => {
      render(
        <QueryBar
          catalog={{ ...CATALOG, limits: { groupingFilters: 1 } }}
          onChange={() => {}}
          value={{
            ...EMPTY_QUERY,
            grouping: { filters: ["parity/even"], levels: ["parity"] },
          }}
        />,
      );
      pressButton("Group", "Parity: Even");

      await expect(isDisabled(/^Odd/u)).resolves.toBe(true);
      await expect(isDisabled(/^Even/u)).resolves.toBe(false);
      expect(screen.getByRole("status").textContent).toBe(
        "Most this grouping takes: filters 1.",
      );
    });
  });

  describe("exclusive sorts", () => {
    const catalog = {
      ...CATALOG,
      exclusiveSorts: [["digits", "parity"]],
      sorts: [{ name: "Count", slug: "count" }],
    };
    const value: QueryState = {
      ...EMPTY_QUERY,
      sorting: {
        levels: [
          { field: "count", order: "ASCENDING" },
          { field: "digits", order: "DESCENDING" },
        ],
      },
    };

    it("replaces the earlier sort of a set as another is picked", async () => {
      const onChange = vi.fn<(next: QueryState) => void>();

      render(
        <QueryBar
          catalog={catalog}
          onChange={onChange}
          value={value}
        />,
      );
      fireEvent.click(
        within(await openMenu("Sort")).getByRole("treeitem", {
          name: /^Parity/u,
        }),
      );

      expect(changed(onChange).sorting?.levels).toStrictEqual([
        { field: "count", order: "ASCENDING" },
        { field: "parity", order: "ASCENDING" },
      ]);
    });

    it("drops the sort a facet's replacement rules out", async () => {
      const onChange = vi.fn<(next: QueryState) => void>();

      render(
        <QueryBar
          catalog={catalog}
          onChange={onChange}
          value={value}
        />,
      );
      fireEvent.click(
        within(await openFacet("Sort", "Sorted by Count, ascending")).getByRole(
          "treeitem",
          {
            name: /^Parity/u,
          },
        ),
      );

      expect(changed(onChange).sorting?.levels).toStrictEqual([
        { field: "parity", order: "ASCENDING" },
      ]);
    });
  });

  describe("several sorts taken with the standing default among them", () => {
    it("keeps the default, in its own order", async () => {
      await expect(takeSize({})).resolves.toStrictEqual({
        levels: [
          { field: "digits", order: "DESCENDING" },
          { field: "length", order: "ASCENDING" },
        ],
      });
    });

    it("still keeps one of an exclusive set", async () => {
      await expect(
        takeSize({ exclusiveSorts: [["digits", "length"]] }),
      ).resolves.toStrictEqual({
        levels: [{ field: "length", order: "ASCENDING" }],
      });
    });

    it("draws a default written first ahead of what follows it", () => {
      renderBar(
        {
          ...EMPTY_QUERY,
          sorting: {
            levels: [
              { field: "digits", order: "DESCENDING" },
              { field: "length", order: "ASCENDING" },
            ],
          },
        },
        {
          catalog: {
            ...NESTED_CATALOG,
            defaultSort: { field: "digits", order: "DESCENDING" },
            exclusiveSorts: [["digits", "weight"]],
          },
        },
      );

      expect(
        within(screen.getByRole("group", { name: "Sort" }))
          .getAllByRole("button", { name: /^Sorted by/ })
          .map((button) => button.getAttribute("aria-label")),
      ).toStrictEqual([
        "Sorted by Digits, descending",
        "Sorted by Length, ascending",
      ]);
    });
  });

  it("gives the Range branch and its categories no ellipsis", async () => {
    renderBar(EMPTY_QUERY, { catalog: NESTED_CATALOG });
    const tree = await openMenu("Filter");

    press(tree, /^Range/);

    expect(within(tree).getByRole("treeitem", { name: /^Size/ })).toBeDefined();
    expect(
      within(tree).queryByRole("button", { name: "Range options" }),
    ).toBeNull();
    expect(
      within(tree).queryByRole("button", { name: "Size options" }),
    ).toBeNull();
  });

  it("shows the bounds of a range replaced while its panel is open", async () => {
    const bar = (start: string): ReactNode => (
      <QueryBar
        catalog={CATALOG}
        onChange={() => {}}
        value={{
          ...EMPTY_QUERY,
          filtering: {
            rules: [
              { field: "digits", operator: "BETWEEN", values: [start, ""] },
            ],
          },
        }}
      />
    );
    const { rerender } = render(bar("1"));
    pressButton("Filter", "from 1");
    await screen.findByTestId("range-panel");

    rerender(bar("5"));

    const from = await screen.findByRole<HTMLInputElement>("spinbutton", {
      name: "From",
    });

    expect(from.value).toBe("5");
  });

  describe("a catalog with categories and a tree of filters", () => {
    /** Chooses an item of a branch's ellipsis in a strip's menu. */
    const take = async (
      strip: string,
      branch: string,
      item: string,
      value: QueryState = EMPTY_QUERY,
    ): Promise<QueryState> => {
      const onChange = renderBar(value, { catalog: NESTED_CATALOG });
      const tree = await openMenu(strip);

      // A select kind starts closed over its categories.
      if (strip === "Select") {
        press(tree, /^Tags/);
      }

      fireEvent.click(
        within(tree).getByRole("button", { name: `${branch} options` }),
      );
      fireEvent.click(
        await screen.findByRole("menuitemcheckbox", { name: item }),
      );

      return changed(onChange);
    };
    const filtered: QueryState = {
      ...EMPTY_QUERY,
      filtering: {
        rules: [
          {
            field: "parity",
            operator: "IS",
            values: ["even", "two", "four", "odd"],
          },
        ],
      },
    };
    const grouped: QueryState = {
      ...EMPTY_QUERY,
      grouping: {
        filters: ["parity/even", "parity/two", "parity/four", "parity/odd"],
        levels: ["parity"],
      },
    };
    const selected: QueryState = {
      ...EMPTY_QUERY,
      selecting: { attributes: ["prime", "square"] },
    };
    const sorted: QueryState = {
      ...EMPTY_QUERY,
      sorting: {
        levels: [
          { field: "digits", order: "ASCENDING" },
          { field: "length", order: "ASCENDING" },
        ],
      },
    };

    it.each([
      {
        branch: "Kinds",
        item: "Filter by descendants",
        key: "filtering",
        strip: "Filter",
        value: filtered,
      },
      {
        branch: "Kinds",
        item: "Group by descendants",
        key: "grouping",
        strip: "Group",
        value: grouped,
      },
      {
        branch: "Shape",
        item: "Select by leaves",
        key: "selecting",
        strip: "Select",
        value: selected,
      },
      {
        branch: "Size",
        item: "Sort by children",
        key: "sorting",
        strip: "Sort",
        value: sorted,
      },
    ] as const)(
      "adds several from $strip",
      async ({ branch, item, key, strip, value }) => {
        const next = await take(strip, branch, item);

        expect(next[key]).toStrictEqual(value[key]);
      },
    );

    it.each([
      ["Filter", "Kinds", "Filter by descendants", filtered, "filtering"],
      ["Sort", "Size", "Sort by children", sorted, "sorting"],
    ] as const)(
      "clears several from %s",
      async (strip, branch, item, value, key) => {
        await expect(
          take(strip, branch, item, value),
        ).resolves.not.toHaveProperty(key);
      },
    );

    it("clears several filters of a grouping, keeping its level", async () => {
      const next = await take(
        "Group",
        "Parity",
        "Group by descendants",
        grouped,
      );

      expect(next.grouping).toStrictEqual({ levels: ["parity"] });
    });

    it("clears several from Select", async () => {
      const next = await take("Select", "Shape", "Select by leaves", selected);

      expect(next.selecting).toStrictEqual({ attributes: [] });
    });

    it("lists categories open, a filter's own filters beneath it, icons drawn", async () => {
      renderBar(filtered, { catalog: NESTED_CATALOG });
      const tree = await openMenu("Filter");

      press(tree, /^Parity/);
      press(tree, /^Even/);

      expect(
        within(tree).getByRole("treeitem", { name: /^Two/ }),
      ).toBeDefined();
      expect(within(tree).getByTestId("even-icon")).toBeDefined();
      expect(
        screen.getByRole("group", { name: "Filter" }).textContent,
      ).toContain("Even +3");
    });

    it("draws a lone filter's icon in its facet, and disables a disabled", async () => {
      renderBar(
        {
          ...EMPTY_QUERY,
          filtering: {
            rules: [{ field: "parity", operator: "IS", values: ["even"] }],
          },
        },
        { catalog: NESTED_CATALOG },
      );

      expect(
        within(screen.getByRole("group", { name: "Filter" })).getByTestId(
          "even-icon",
        ),
      ).toBeDefined();
      await openMenu("Sort");
      await expect(isDisabled(/^Weight/)).resolves.toBe(true);
    });
  });

  describe("a view that says what it sets", () => {
    const catalog: QueryCatalog = {
      ...CATALOG,
      views: [
        {
          name: "Evens",
          query: { grouping: { levels: ["parity"] } },
          slug: "evens",
        },
      ],
    };

    it("sets it on picking", async () => {
      const onChange = renderBar(EMPTY_QUERY, { catalog });

      press(await openMenu("View"), "Evens");

      expect(changed(onChange)).toStrictEqual({
        ...EMPTY_QUERY,
        grouping: { levels: ["parity"] },
        viewing: { view: "evens" },
      });
    });

    it("says Custom once the query leaves it, and sets it again", async () => {
      const onChange = renderBar(
        { ...EMPTY_QUERY, viewing: { view: "evens" } },
        { catalog },
      );

      press(await openFacet("View", "Custom"), "Evens");

      expect(changed(onChange).grouping).toStrictEqual({ levels: ["parity"] });
    });
  });

  describe("the catalog's page sizes", () => {
    it("offers them in the page strip", async () => {
      render(
        <PageStrip
          catalog={{ ...CATALOG, pageSizes: [10, 20] }}
          onChange={() => {}}
          value={FULL_QUERY}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: /^Page Page/ }));
      const group = await screen.findByRole("group", { name: "Rows per page" });

      expect(
        within(group)
          .getAllByRole("button")
          .map((size) => size.textContent),
      ).toStrictEqual(["10", "20"]);
    });

    it.each([
      [[10, 20], "10"],
      [[25, 50], "50"],
    ])("presses the default size among %j", async (pageSizes, pressed) => {
      render(
        <PageStrip
          catalog={{ ...CATALOG, pageSizes }}
          onChange={() => {}}
          total={100}
          value={EMPTY_QUERY}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: /^Page 1 to/ }));
      const group = await screen.findByRole("group", { name: "Rows per page" });

      expect(
        within(group).getByRole("button", { pressed: true }).textContent,
      ).toBe(pressed);
    });
  });

  describe("the caller's own facets and rows", () => {
    const own = { key: "own", label: "Mine" };

    it.each([
      ["Layout", LayoutStrip],
      ["Display", DisplayStrip],
      ["View", ViewStrip],
      ["Select", SelectStrip],
      ["Group", GroupStrip],
      ["Sort", SortStrip],
      ["Filter", FilterStrip],
      ["Page", PageStrip],
    ])("draws facets around those of %s", (title, Strip) => {
      render(
        <Strip
          catalog={CATALOG}
          facets={{
            after: [{ key: "last", label: "Last" }],
            before: [own],
          }}
          onChange={() => {}}
          value={FULL_QUERY}
        />,
      );

      const labels = within(screen.getByRole("group", { name: title }))
        .getAllByTestId("query-facet")
        .map((facet) => facet.textContent);

      expect(labels.at(0)).toContain("Mine");
      expect(labels.at(-1)).toContain("Last");
    });

    it.each([
      ["Layout", LayoutStrip],
      ["Display", DisplayStrip],
    ])("appends rows to the menu of %s", async (title, Strip) => {
      const onChange = vi.fn<(next: QueryState) => void>();

      render(
        <Strip
          catalog={{ ...CATALOG, displays: [] }}
          items={[{ label: "Width", value: "width" }]}
          onChange={onChange}
          value={EMPTY_QUERY}
        />,
      );

      const tree = await openMenu(title);

      press(tree, /^Width/);

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("how its menus search", () => {
    // Two sizes share each name, so a match says nothing without its branch.
    it("hands every strip's menu the options it is given", async () => {
      const values = [
        { name: "1", slug: "one" },
        { name: "1", slug: "other-one" },
      ];
      const attributes = values.map((option, index) => ({
        discrete: { options: [option] },
        name: `Width ${String(index)}`,
        slug: `width-${String(index)}`,
        strips: ["filter" as const],
      }));

      render(
        <QueryBar
          catalog={{ ...CATALOG, attributes }}
          menus={{ noteBranches: true }}
          onChange={vi.fn<(next: QueryState) => void>()}
          value={EMPTY_QUERY}
        />,
      );
      await openMenu("Filter");
      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "1" },
      });

      const rows = await screen.findAllByRole("treeitem");

      expect(rows.map((row) => row.textContent)).toStrictEqual([
        "1Width 0",
        "1Width 1",
      ]);
    });
  });

  describe("query bar over the shared attributes", () => {
    const catalog = {
      attributes: SAMPLE_ATTRIBUTES,
      displays: [],
      layouts: [],
      views: [],
    };
    const empty: QueryState = { display: [], layout: "table" };

    it("draws the group, sort and filter strips, and no Select", () => {
      render(
        <QueryBar
          catalog={catalog}
          onChange={vi.fn<() => void>()}
          value={empty}
        />,
      );

      expect(screen.getAllByTestId("attribute-query-strip")).toHaveLength(3);
      expect(
        screen.getAllByRole("button").map((button) => button.textContent),
      ).toStrictEqual(expect.arrayContaining(["Group", "Sort", "Filter"]));
      expect(screen.queryByRole("button", { name: "Select" })).toBeNull();
    });

    it("asks once for the values a link names and the catalog lacks", () => {
      const onLoadOptions = vi.fn<(attribute: string) => void>();
      const value: QueryState = {
        ...empty,
        filtering: {
          rules: [{ field: "tag", operator: "IS", values: ["new"] }],
        },
      };
      const bar = (
        <QueryBar
          catalog={{
            ...catalog,
            attributes: [
              ...SAMPLE_ATTRIBUTES,
              {
                isDisabled: false,
                isFilterable: true,
                isFilteringRequired: false,
                name: "tag",
                note: "",
                slug: "tag",
              },
            ],
          }}
          onChange={vi.fn<() => void>()}
          onLoadOptions={onLoadOptions}
          value={value}
        />
      );
      const view = render(bar);

      view.rerender(bar);

      expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("tag");
    });

    it("draws a typed filter's inputs from the filter's values", async () => {
      render(
        <QueryBar
          catalog={catalog}
          onChange={vi.fn<() => void>()}
          timeZone="UTC"
          value={{
            ...empty,
            filtering: {
              rules: [{ field: "label", operator: "CONTAINS", values: ["a"] }],
            },
          }}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "“a”" }));

      await expect(screen.findByTestId("value-panel")).resolves.toBeDefined();
    });
  });

  describe("compact query controls and phones", () => {
    const COMPACT = /^Compact query controls/;
    /** Color holds values to select without being selectable itself. */
    const attributes = SAMPLE_ATTRIBUTES.map((attribute) =>
      ["gold", "red", "shape"].includes(attribute.slug)
        ? { ...attribute, isSelectable: true }
        : attribute,
    );
    const shared: AttributeCatalog = {
      attributes,
      displays: [{ name: "Icons", slug: "icons" }],
      layouts: [
        { name: "Table", slug: "table" },
        { name: "Cards", slug: "cards" },
      ],
      pageSizes: [25, 50],
      search: [{ field: "label", operator: "CONTAINS" }],
      views: [{ name: "Recent", query: { layout: "cards" }, slug: "recent" }],
    };
    const empty: QueryState = { display: [], layout: "table" };
    const compact: QueryState = { ...empty, display: ["compact"] };
    const emitted: QueryState[] = [];

    /** A page holding its own query, its results beneath the bar. */
    function Page(
      properties: Readonly<
        Partial<QueryBarProperties> & { initial?: QueryState }
      >,
    ): ReactNode {
      const { catalog = shared, initial = empty, ...rest } = properties;
      const [value, setValue] = useState(initial);

      return (
        <QueryBar
          {...rest}
          catalog={catalog}
          onChange={(next) => {
            emitted.push(next);
            setValue(next);
          }}
          value={value}
        >
          <p data-testid="results">Results</p>
        </QueryBar>
      );
    }

    beforeEach(() => {
      cleanup();
      emitted.length = 0;
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("swaps the strips for the buttons, and back", async () => {
      render(<Page />);
      const results = screen.getByTestId("results");

      expect(screen.queryByTestId("query-sheet")).toBeNull();

      fireEvent.click(await openDisplayMenu());

      expect(emitted.at(-1)?.display).toStrictEqual(["compact"]);
      expect(screen.queryByTestId("attribute-query-strip")).toBeNull();
      expect(screen.queryByTestId("query-strip")).toBeNull();
      expect(screen.queryByTestId("query-pager")).toBeNull();
      expect(screen.getByRole("searchbox")).toBeDefined();
      expect(screen.queryByTestId("query-sheet-room")).toBeNull();
      // The results stay mounted, and the buttons are where the strips were.
      expect(screen.getByTestId("results")).toBe(results);

      const bar = screen.getByTestId("query-bar");
      const sheet = within(bar).getByTestId("query-sheet");

      expect(screen.getByRole("searchbox").compareDocumentPosition(sheet)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
      expect(sheet.compareDocumentPosition(results)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
      expect(
        within(sheet).getByTestId("query-sheet-bar").className,
      ).not.toContain("sticky");

      const entry = await openEntry("Display");
      fireEvent.click(within(entry).getByRole("treeitem", { name: COMPACT }));

      expect(emitted.at(-1)?.display).toStrictEqual([]);
      expect(screen.queryByTestId("query-sheet")).toBeNull();
      expect(screen.getAllByTestId("attribute-query-strip")).toHaveLength(3);
    });

    it("moves the focus to the first button as Compact is turned on", async () => {
      render(<Page />);
      const row = await openDisplayMenu();
      row.focus();
      fireEvent.click(row);

      await waitFor(() => {
        expect(document.activeElement).toBe(
          screen.getByRole("button", { name: /^Group/ }),
        );
      });
    });

    it("moves the focus to the Display opener as Compact is turned off", async () => {
      render(<Page initial={compact} />);
      const entry = await openEntry("Display");
      const row = within(entry).getByRole("treeitem", { name: COMPACT });
      row.focus();
      fireEvent.click(row);

      await waitFor(() => {
        expect(document.activeElement).toBe(
          screen.getByRole("button", { name: "Display" }),
        );
      });
    });

    it("takes no focus on load, or as the width changes", async () => {
      const listeners = new Set<() => void>();
      vi.stubGlobal("matchMedia", () => ({
        addEventListener: (_type: string, listener: () => void) => {
          listeners.add(listener);
        },
        removeEventListener: (_type: string, listener: () => void) => {
          listeners.delete(listener);
        },
      }));
      render(<Page initial={compact} />);

      expect(document.activeElement).toBe(document.body);

      for (const width of [390, 1200]) {
        vi.stubGlobal("innerWidth", width);
        act(() => {
          for (const listener of listeners) listener();
        });
        await act(async () => {
          await new Promise((resolve) => {
            setTimeout(resolve);
          });
        });

        expect(document.activeElement).toBe(document.body);
      }
    });

    it.each([
      { held: "searchbox", options: {} },
      { held: "button", options: { name: "Display" } },
    ] as const)(
      "hydrates a phone's page with the $held focused before, without an error",
      async ({ held, options }) => {
        const onError = vi.spyOn(console, "error");
        const onHydrationError = vi.fn<() => void>();
        const container = document.createElement("div");
        document.body.append(container);
        container.innerHTML = renderToString(<Page />);
        const focused = within(container).getByRole(held, options);
        focused.focus();
        vi.stubGlobal("innerWidth", 390);
        const root = await act(() =>
          hydrateRoot(container, <Page />, {
            onRecoverableError: onHydrationError,
          }),
        );

        expect(screen.getByTestId("query-sheet-room")).toBeDefined();
        expect(onError).not.toHaveBeenCalled();
        expect(onHydrationError).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(
          held === "searchbox" ? focused : document.body,
        );

        act(() => {
          root.unmount();
        });
        container.remove();
        onError.mockRestore();
      },
    );

    it("draws a phone's bar at the bottom, after the results", async () => {
      vi.stubGlobal("innerWidth", 390);
      render(<Page initial={compact} />);

      expect(screen.getByTestId("query-sheet-room")).toBeDefined();
      expect(screen.queryByTestId("query-strip")).toBeNull();
      expect(screen.queryByTestId("attribute-query-strip")).toBeNull();
      expect(screen.getByRole("searchbox")).toBeDefined();
      expect(
        screen
          .getByTestId("results")
          .compareDocumentPosition(screen.getByTestId("query-sheet")),
      ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

      // Compact does nothing on a phone, so Display leaves it out.
      const entry = await openEntry("Display");

      expect(
        within(entry).queryByRole("treeitem", { name: COMPACT }),
      ).toBeNull();

      fireEvent.click(within(entry).getByRole("treeitem", { name: /^Icons/ }));

      expect(emitted.at(-1)?.display).toStrictEqual(["compact", "icons"]);
    });

    it("counts a single result as one", () => {
      vi.stubGlobal("innerWidth", 390);
      render(
        <Page
          initial={empty}
          total={1}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: / more: / }));

      expect(
        screen.getByRole("button", { name: "Show 1 result" }),
      ).toBeDefined();
    });

    it("lists the rest with their settings, each changing the query", async () => {
      vi.stubGlobal("innerWidth", 390);
      render(
        <Page
          initial={{ ...empty, display: ["icons"] }}
          total={1234}
        />,
      );

      expect(rest()).toBe("5 more: Layout, Display, View, Select, Page");

      fireEvent.click(screen.getByRole("button", { name: / more: / }));
      const list = await screen.findByTestId("sheet-rest");

      expect(
        within(list)
          .getAllByRole("button")
          .map((button) => button.textContent),
      ).toStrictEqual([
        "LayoutTable",
        "DisplayIcons",
        "ViewCustom",
        "SelectDefault",
        "PagePage 1",
      ]);
      expect(
        screen.getByRole("button", { name: "Show 1,234 results" }),
      ).toBeDefined();

      const press = async (label: string, name: RegExp): Promise<void> => {
        fireEvent.click(
          within(screen.getByTestId("sheet-rest")).getByRole("button", {
            name: "All options",
          }),
        );
        fireEvent.click(
          within(screen.getByTestId("sheet-rest")).getByRole("button", {
            name: new RegExp(`^${label}`),
          }),
        );
        fireEvent.click(
          await within(screen.getByTestId("sheet-rest")).findByRole(
            "treeitem",
            { name },
          ),
        );
      };

      fireEvent.click(within(list).getByRole("button", { name: /^Layout/ }));
      fireEvent.click(
        within(screen.getByTestId("sheet-rest")).getByRole("treeitem", {
          name: /^Cards/,
        }),
      );

      expect(emitted.at(-1)?.layout).toBe("cards");

      await press("Display", /^Icons/);

      expect(emitted.at(-1)?.display).toStrictEqual([]);

      await press("View", /^Recent/);

      expect(emitted.at(-1)?.viewing).toStrictEqual({ view: "recent" });

      await press("Select", /^look/);
      fireEvent.click(
        within(screen.getByTestId("sheet-rest")).getByRole("treeitem", {
          name: /^shape/,
        }),
      );

      expect(emitted.at(-1)?.selecting?.attributes).toStrictEqual(["shape"]);

      fireEvent.click(
        within(screen.getByTestId("sheet-rest")).getByRole("button", {
          name: "All options",
        }),
      );
      fireEvent.click(
        within(screen.getByTestId("sheet-rest")).getByRole("button", {
          name: /^Page/,
        }),
      );
      fireEvent.click(screen.getByRole("button", { name: "Next page" }));

      expect(emitted.at(-1)?.pagination).toStrictEqual({ page: 2, size: 50 });
    });

    it("lists only what the catalog offers, and counts no unknown total", () => {
      vi.stubGlobal("innerWidth", 390);
      render(
        <Page
          catalog={{
            attributes: SAMPLE_ATTRIBUTES,
            displays: [],
            layouts: [],
            views: [],
          }}
        />,
      );

      expect(rest()).toBe("1 more: Page");
    });

    it("edits Group, Sort and Filter as the strips do", async () => {
      const onExpandAll = vi.fn<(level: number) => void>();
      render(
        <Page
          catalog={{
            ...shared,
            defaultSort: { field: "place", order: "ASCENDING" },
          }}
          initial={{ ...compact, grouping: { levels: ["look", "place"] } }}
          onExpandAll={onExpandAll}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: /^Group/ }));
      const sheet = await screen.findByRole("dialog");
      fireEvent.click(
        within(within(sheet).getByRole("list", { name: "Picked" })).getByRole(
          "button",
          {
            name: "place",
          },
        ),
      );
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Expand all" }),
      );

      // Look stands for its four attributes, a level each.
      expect(onExpandAll).toHaveBeenCalledExactlyOnceWith(4);
      expect(emitted).toStrictEqual([]);

      fireEvent.click(
        within(screen.getByRole("dialog")).getByRole("button", {
          name: /^Sort/,
        }),
      );

      // The standing default is drawn and never written.
      fireEvent.click(
        within(screen.getByRole("dialog")).getByRole("checkbox", {
          name: /^color/,
        }),
      );

      expect(emitted.at(-1)?.sorting?.levels).toStrictEqual([
        { field: "color", order: "ASCENDING" },
      ]);
    });

    it("reads the values of an attribute opened in Filter", async () => {
      const onLoadOptions = vi.fn<(attribute: string) => void>();
      vi.stubGlobal("innerWidth", 390);
      render(
        <Page
          catalog={{
            ...shared,
            attributes: [
              ...SAMPLE_ATTRIBUTES,
              {
                isDisabled: false,
                isFilterable: true,
                isFilteringRequired: false,
                name: "tag",
                note: "",
                parents: [{ order: 5, slug: "record" }],
                slug: "tag",
              },
            ],
          }}
          onLoadOptions={onLoadOptions}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: /^Filter/ }));
      fireEvent.click(
        await screen.findByRole("button", { name: "tag, values" }),
      );

      expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("tag");
    });
  });
});
