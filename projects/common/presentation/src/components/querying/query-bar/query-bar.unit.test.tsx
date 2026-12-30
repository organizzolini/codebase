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

import { SAMPLE_ATTRIBUTES } from "./components/attribute-menu/attribute-menu.fixtures";
import { DisplayStrip } from "./components/presentation-strips/components/display-strip/display-strip";
import { LayoutStrip } from "./components/presentation-strips/components/layout-strip/layout-strip";
import { PageStrip } from "./components/presentation-strips/components/page-strip/page-strip";
import { SelectStrip } from "./components/presentation-strips/components/select-strip/select-strip";
import { ViewStrip } from "./components/presentation-strips/components/view-strip/view-strip";
import { QueryBar } from "./query-bar";
import { BARE_ATTRIBUTE } from "./query-bar.constants";
import { CATALOG, EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";

import type { QueryBarProperties } from "./query-bar";
import type { QueryCatalog, QueryState } from "./query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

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

/** How many icons the sheet's buttons draw. */
function countIcons(): number {
  return screen.getByTestId("sheet-buttons").querySelectorAll("svg").length;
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

/** Opens the Display strip's menu, giving its compact row. */
async function openDisplayMenu(): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name: "Display" }));

  return await screen.findByRole("treeitem", {
    name: /^Compact query controls/,
  });
}

/** Opens the list of the rest, and one of its entries. */
async function openEntry(label: string): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name: "All options" }));
  const list = await screen.findByTestId("sheet-list");
  const entry = list.querySelector<HTMLElement>(`[data-entry="${label}"]`);
  fireEvent.click(entry ?? list);

  return screen.getByTestId("sheet-list");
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

/** Opens a Select facet's actions, from its name. */
async function openOptions(strip: string, facet: string): Promise<HTMLElement> {
  pressButton(strip, facet);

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

describe(QueryBar, () => {
  it("draws the eight strips in order", () => {
    renderBar(EMPTY_QUERY);

    expect(
      screen
        .getAllByTestId("query-strip")
        .map((strip) => strip.getAttribute("aria-label")),
    ).toStrictEqual(STRIP_TITLES);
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

    it("draws the same one for each strip in every site", () => {
      drawnWith();
      const icons = STRIP_TITLES.map((name) =>
        screen
          .getByRole("button", { name })
          .querySelector("svg")
          ?.getAttribute("class")
          ?.replace(/^lucide lucide-/u, "")
          .split(" ")
          .at(0),
      );

      expect(icons).toStrictEqual([
        "layout-dashboard",
        "sliders-horizontal",
        "eye",
        "mouse-pointer-2",
        "list-tree",
        "arrow-up-down",
        "funnel",
        "layers",
      ]);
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

    press(tree, "Square");

    expect(changed(onChange)).toStrictEqual({
      ...FULL_QUERY,
      selecting: { attributes: ["digits", "prime", "square"] },
    });
  });

  it("replaces a selected field from its facet, offering no other pick", async () => {
    const onChange = renderBar(FULL_QUERY);
    const tree = await openFacet("Select", "Digits");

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

    expect(
      within(other)
        .getByRole("treeitem", { name: /^Fields/ })
        .getAttribute("aria-expanded"),
    ).toBe("true");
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
    render(
      <DisplayStrip
        catalog={{ ...CATALOG, displays: [] }}
        onChange={() => {}}
        value={EMPTY_QUERY}
      />,
    );

    expect(screen.queryByRole("group", { name: "Display" })).toBeNull();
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

  it("shows an option's note and its links in its menu", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Select");

    press(tree, /^Fields/);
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
    const tree = await openMenu("Layout");
    const cards = nth(within(tree).getAllByRole("treeitem"), 1);

    fireEvent.keyDown(cards, { key: "a" });
    fireEvent.keyDown(cards, { key: " " });

    expect(changed(onChange)).toStrictEqual({
      ...EMPTY_QUERY,
      layout: "cards",
    });
  });

  it("exposes picks as checked in a multi-pick tree and selected in a single-pick one", async () => {
    renderBar(FULL_QUERY);
    const multi = await openMenu("Display");

    expect(multi.getAttribute("aria-multiselectable")).toBe("true");
    expect(
      within(multi)
        .getByRole("treeitem", { name: /^Notes/ })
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

  it("stays on the Select facet through a replacement", async () => {
    render(
      <Kept
        initial={{ ...EMPTY_QUERY, selecting: { attributes: ["digits"] } }}
      />,
    );
    const group = screen.getByRole("group", { name: "Select" });
    const button = within(group).getByRole("button", { name: "Digits" });

    button.focus();
    fireEvent.click(button);
    fireEvent.click(await screen.findByRole("menuitem", { name: "Replace…" }));
    const item = await screen.findByRole("treeitem", { name: /^Parity/u });
    item.focus();
    fireEvent.click(item);

    await waitFor(() => {
      expect(document.activeElement).toBe(
        within(group).getByRole("button", { name: "Parity" }),
      );
    });
  });

  describe("a view that says what it sets", () => {
    const catalog: QueryCatalog = {
      ...CATALOG,
      views: [
        {
          name: "Evens",
          query: { grouping: { facets: ["parity"] } },
          slug: "evens",
        },
      ],
    };

    it("sets it on picking", async () => {
      const onChange = renderBar(EMPTY_QUERY, { catalog });

      press(await openMenu("View"), "Evens");

      expect(changed(onChange)).toStrictEqual({
        ...EMPTY_QUERY,
        grouping: { facets: ["parity"] },
        viewing: { view: "evens" },
      });
    });

    it("says Custom once the query leaves it, and sets it again", async () => {
      const onChange = renderBar(
        { ...EMPTY_QUERY, viewing: { view: "evens" } },
        { catalog },
      );

      press(await openFacet("View", "Custom"), "Evens");

      expect(changed(onChange).grouping).toStrictEqual({ facets: ["parity"] });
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
    it.each([
      ["Layout", "Search layouts…"],
      ["Display", "Search displays…"],
      ["View", "Search views…"],
      ["Select", "Select…"],
    ])(
      "words %s's search box, and marks its first match",
      async (title, words) => {
        renderBar(EMPTY_QUERY);
        await openMenu(title);
        const search = screen.getByRole("combobox");
        const [first] = screen.getAllByRole("treeitem");

        expect(search.getAttribute("placeholder")).toBe(words);

        fireEvent.change(search, {
          target: { value: first?.dataset["name"] ?? "a" },
        });

        expect(search.getAttribute("aria-activedescendant")).toMatch(/./u);
      },
    );

    // Two sizes share each name, so a match says nothing without its branch.
    it("hands every strip's menu the options it is given", async () => {
      const layouts = [0, 1].map((index) => ({
        children: [{ name: "1", slug: `one-${String(index)}` }],
        folder: true,
        name: `Width ${String(index)}`,
        slug: `width-${String(index)}`,
      }));

      render(
        <QueryBar
          catalog={{ ...CATALOG, layouts }}
          menus={{ noteBranches: false, placeholder: "Find a width" }}
          onChange={vi.fn<(next: QueryState) => void>()}
          value={EMPTY_QUERY}
        />,
      );
      await openMenu("Layout");
      fireEvent.change(screen.getByRole("combobox"), {
        target: { value: "1" },
      });

      const rows = await screen.findAllByRole("treeitem");

      expect(rows.map((row) => row.textContent)).toStrictEqual(["1", "1"]);
      expect(screen.getByRole("combobox").getAttribute("placeholder")).toBe(
        "Find a width",
      );
    });
  });

  describe("query bar over sample attributes", () => {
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
                ...BARE_ATTRIBUTE,
                isFilterable: true,
                name: "tag",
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
    const shared: QueryCatalog = {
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

    describe("what a page adds or leaves out", () => {
      const own = {
        canCollapse: () => false,
        date: {
          navigation: {
            isToday: true,
            next: vi.fn<() => void>(),
            prev: vi.fn<() => void>(),
            title: "December 2026",
            today: vi.fn<() => void>(),
          },
        },
        displayRows: {
          facets: { after: [{ key: "symbols", label: "Glyphs" }] },
          items: [{ label: "Stars", value: "stars" }],
          onPick: vi.fn<(slugs: readonly string[]) => void>(),
          picked: [],
        },
        entries: [{ label: "Sky", render: () => <p>Every star</p> }],
        hidden: ["sort", "page", "select"],
        hint: "Weeks come first",
        locked: {
          before: [
            { key: "week", label: "Week", lockedReason: "The layout's" },
          ],
        },
        ownStrips: <p>Zoom</p>,
      } satisfies Partial<QueryBarProperties>;
      const grouped: QueryState = {
        ...empty,
        filtering: {
          rules: [{ field: "color", operator: "IS", values: ["red"] }],
        },
        grouping: { facets: ["color"] },
      };

      it("draws them among the strips", async () => {
        render(
          <Page
            {...own}
            initial={grouped}
            onCollapseAll={vi.fn<() => void>()}
            toHref={({ viewing }) => `/${viewing?.view ?? ""}`}
          />,
        );
        const strip = (name: string): null | string =>
          screen.getByRole("group", { name }).textContent;

        expect(
          screen
            .getAllByTestId("query-strip")
            .map((drawn) => drawn.getAttribute("aria-label")),
        ).toStrictEqual(["Layout", "Display", "View", "Group", "Filter"]);
        expect(strip("Display")).toBe("DisplayGlyphs");
        expect(strip("Group")).toMatch(/^GroupWeek.*color/u);
        expect(strip("Filter")).toMatch(/^Filter.*December 2026.*and.*color/u);
        expect(
          screen.getByRole("button", { name: "Group" }).getAttribute("title"),
        ).toBe("Weeks come first");
        expect(screen.getByText("Zoom")).toBeDefined();

        await openMenu("Display");
        fireEvent.click(screen.getByRole("treeitem", { name: /^Stars/ }));

        expect(own.displayRows.onPick).toHaveBeenCalledWith(["stars"]);

        fireEvent.keyDown(document.activeElement ?? document.body, {
          key: "Escape",
        });
        await openMenu("View");

        expect(
          screen
            .getByRole("treeitem", { name: /^Recent/ })
            .querySelector("a")
            ?.getAttribute("href"),
        ).toBe("/recent");
      });

      it("draws them in the sheet", async () => {
        render(
          <Page
            {...own}
            initial={{ ...grouped, display: ["compact"] }}
          />,
        );

        expect(screen.queryByText("Zoom")).toBeNull();
        expect(screen.queryByRole("button", { name: /^Sort/ })).toBeNull();

        fireEvent.click(
          screen.getByRole("button", {
            name: "All options",
          }),
        );
        fireEvent.click(await screen.findByRole("button", { name: /^Sky/ }));

        expect(screen.getByText("Every star")).toBeDefined();
      });
    });

    it("draws a phone's buttons with the strips' icons, or none", () => {
      const { rerender } = render(<Page initial={compact} />);
      expect(countIcons()).toBe(3);

      rerender(
        <Page
          icons={false}
          initial={compact}
        />,
      );

      expect(countIcons()).toBe(0);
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
      fireEvent.click(screen.getByRole("button", { name: "All options" }));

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

      fireEvent.click(screen.getByRole("button", { name: "All options" }));
      const list = await screen.findByTestId("sheet-list");

      expect(
        within(list)
          .getAllByRole("button")
          .map((button) => button.textContent),
      ).toStrictEqual([
        "PagePage 1",
        "FilterNone",
        "SortNone",
        "GroupNone",
        "SelectDefault",
        "ViewCustom",
        "DisplayIcons",
        "LayoutTable",
      ]);
      expect(
        screen.getByRole("button", { name: "Show 1,234 results" }),
      ).toBeDefined();

      const press = async (label: string, name: RegExp): Promise<void> => {
        fireEvent.click(
          within(screen.getByTestId("sheet-list")).getByRole("button", {
            name: "All options",
          }),
        );
        fireEvent.click(
          within(screen.getByTestId("sheet-list")).getByRole("button", {
            name: new RegExp(`^${label}`),
          }),
        );
        fireEvent.click(
          await within(screen.getByTestId("sheet-list")).findByRole(
            "treeitem",
            { name },
          ),
        );
      };

      fireEvent.click(within(list).getByRole("button", { name: /^Layout/ }));
      fireEvent.click(
        within(screen.getByTestId("sheet-list")).getByRole("treeitem", {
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
        within(screen.getByTestId("sheet-list")).getByRole("treeitem", {
          name: /^shape/,
        }),
      );

      expect(emitted.at(-1)?.selecting?.attributes).toStrictEqual(["shape"]);

      fireEvent.click(
        within(screen.getByTestId("sheet-list")).getByRole("button", {
          name: "All options",
        }),
      );
      fireEvent.click(
        within(screen.getByTestId("sheet-list")).getByRole("button", {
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

      fireEvent.click(screen.getByRole("button", { name: "All options" }));

      expect(
        within(screen.getByTestId("sheet-list"))
          .getAllByRole("button")
          .map((button) => button.textContent),
      ).toStrictEqual(["PagePage 1", "FilterNone", "SortNone", "GroupNone"]);
    });

    it("edits Group, Sort and Filter as the strips do", async () => {
      const onExpandAll = vi.fn<(level: number) => void>();
      render(
        <Page
          catalog={{
            ...shared,
            defaultSort: { field: "place", order: "ASCENDING" },
          }}
          initial={{ ...compact, grouping: { facets: ["look", "place"] } }}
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

      // Look stands for its four attributes, a facet each.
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

      expect(emitted.at(-1)?.sorting?.facets).toStrictEqual([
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
                ...BARE_ATTRIBUTE,
                isFilterable: true,
                name: "tag",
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
