import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryBar } from "./query-bar";
import { CATALOG, EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";

import type { QueryState } from "./query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** The full query once a change to its results returned it to page 1. */
const FIRST_PAGE_QUERY: QueryState = {
  ...FULL_QUERY,
  pagination: { page: 1, size: 25 },
};

// 🔐 Private Functions

/** The query the one change handed over. */
function changed(onChange: (next: QueryState) => void): QueryState {
  expect(onChange).toHaveBeenCalledTimes(1);

  return nth(nth(vi.mocked(onChange).mock.calls, 0), 0);
}

/** The item at an index, which the test has already shown is there. */
function nth<T>(items: readonly T[], index: number): T {
  const item = items[index];

  if (item === undefined) {
    throw new Error(`Nothing at ${index}`);
  }

  return item;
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
  onLoadFilters?: (group: string) => void,
): (next: QueryState) => void {
  const onChange = vi.fn<(next: QueryState) => void>();

  render(
    <QueryBar
      catalog={CATALOG}
      onChange={onChange}
      onLoadFilters={onLoadFilters}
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
    ).toStrictEqual([
      "Layout",
      "View",
      "Page",
      "Select",
      "Group",
      "Sort",
      "Filter",
      "Display",
    ]);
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

  it("clears the picked view from its button", () => {
    const onChange = renderBar(FULL_QUERY);
    const { viewing: _viewing, ...withoutView } = FIRST_PAGE_QUERY;

    fireEvent.click(screen.getByRole("button", { name: "Clear Overview" }));

    expect(changed(onChange)).toStrictEqual(withoutView);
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
      screen.getByRole("button", { name: "Previous page" }),
    ).toHaveProperty("disabled", true);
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
    expect(screen.getByText("Page 3 of 3 (60 total)")).toBeDefined();
    expect(screen.getByRole("button", { name: "Next page" })).toHaveProperty(
      "disabled",
      true,
    );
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

    expect(screen.getByText("Page 3 of 4 (76 total)")).toBeDefined();
    expect(screen.getByRole("button", { name: "Next page" })).toHaveProperty(
      "disabled",
      false,
    );
  });

  it("sets the page size and returns to the first page", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openMenu("Page"), "100 per page");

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
      selecting: { fields: ["digits"], tags: ["prime", "square"] },
    });
  });

  it("deselects a pick from its button, and drops an empty selection", () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      selecting: { fields: ["digits"], tags: [] },
    });
    const { selecting: _selecting, ...withoutSelecting } = FULL_QUERY;

    pressButton("Select", "Remove Digits");

    expect(changed(onChange)).toStrictEqual(withoutSelecting);
  });

  it("groups by the groups picked, outermost first", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openMenu("Group"), "Primes");

    expect(changed(onChange)).toStrictEqual({
      ...FIRST_PAGE_QUERY,
      grouping: { levels: ["parity", "primes"] },
    });
  });

  it("removes a group level from its button, and drops an empty grouping", () => {
    const onChange = renderBar(FULL_QUERY);
    const { grouping: _grouping, ...withoutGrouping } = FIRST_PAGE_QUERY;

    pressButton("Group", "Remove Parity");

    expect(changed(onChange)).toStrictEqual(withoutGrouping);
  });

  it("adds a sort level ascending after the ones it has", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openMenu("Sort"), /^Parity/);

    expect(changed(onChange)).toStrictEqual({
      ...FIRST_PAGE_QUERY,
      sorting: {
        levels: [
          { direction: "ASCENDING", slug: "digits" },
          { direction: "ASCENDING", slug: "parity" },
        ],
      },
    });
  });

  it("flips a sort level's direction and removes it", () => {
    const onChange = renderBar(FULL_QUERY);
    const { sorting: _sorting, ...withoutSorting } = FIRST_PAGE_QUERY;

    pressButton("Sort", "Sorted by Digits, ascending");
    pressButton("Sort", "Remove Digits");

    expect(onChange).toHaveBeenNthCalledWith(1, {
      ...FIRST_PAGE_QUERY,
      sorting: { levels: [{ direction: "DESCENDING", slug: "digits" }] },
    });
    expect(onChange).toHaveBeenNthCalledWith(2, withoutSorting);
  });

  it("flips only the level pressed", () => {
    const onChange = renderBar({
      ...FULL_QUERY,
      sorting: {
        levels: [
          { direction: "ASCENDING", slug: "digits" },
          { direction: "DESCENDING", slug: "parity" },
        ],
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Parity, descending" }),
    );

    expect(changed(onChange).sorting?.levels).toStrictEqual([
      { direction: "ASCENDING", slug: "digits" },
      { direction: "ASCENDING", slug: "parity" },
    ]);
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
      levels: [{ direction: "ASCENDING" as const, slug: "count" }],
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

  it("removes a display option from its button", () => {
    const onChange = renderBar(FULL_QUERY);

    pressButton("Display", "Remove Notes");

    expect(changed(onChange)).toStrictEqual({ ...FULL_QUERY, display: [] });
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

  it("asks for the filters of a group that has none when it opens", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();

    renderBar(EMPTY_QUERY, onLoadFilters);
    const tree = await openMenu("Filter");

    press(tree, /^Filter/);
    press(tree, /^Parity/);

    expect(onLoadFilters).not.toHaveBeenCalled();

    press(tree, /^Primes/);

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("asks for a group's filters once while they are still loading", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();

    renderBar(EMPTY_QUERY, onLoadFilters);
    const tree = await openMenu("Filter");

    press(tree, /^Filter/);
    press(tree, /^Primes/);
    press(tree, /^Primes/);
    press(tree, /^Primes/);

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("asks again for a group's filters when an earlier answer never came", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();
    const toBar = (catalog: typeof CATALOG): ReactNode => (
      <QueryBar
        catalog={catalog}
        onChange={() => {}}
        onLoadFilters={onLoadFilters}
        value={EMPTY_QUERY}
      />
    );
    const loaded = {
      ...CATALOG,
      groups: CATALOG.groups.map((group) =>
        group.slug === "primes"
          ? { ...group, filters: [{ name: "Two", slug: "two" }] }
          : group,
      ),
    };
    const { rerender } = render(toBar(CATALOG));
    const tree = await openMenu("Filter");

    press(tree, /^Filter/);
    press(tree, /^Primes/);
    rerender(toBar(loaded));
    rerender(toBar(CATALOG));
    press(tree, /^Primes/);
    press(tree, /^Primes/);

    expect(onLoadFilters).toHaveBeenCalledTimes(2);
  });

  it("does not offer a group whose filters are not loaded as a pick when searching", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Filter");

    fireEvent.change(screen.getByRole("textbox", { name: "Search Filter" }), {
      target: { value: "Primes" },
    });

    expect(within(tree).queryByRole("treeitem")).toBeNull();
    expect(within(tree).getByText("No results")).toBeDefined();
  });

  it("does not fail when no one loads filters", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Filter");

    press(tree, /^Filter/);
    press(tree, /^Primes/);

    expect(
      within(tree).getByRole("treeitem", { name: /^Primes/ }),
    ).toBeDefined();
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

  it("moves from the search box to the first row with Down", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Select");

    fireEvent.keyDown(screen.getByRole("textbox", { name: "Search Select" }), {
      key: "ArrowDown",
    });

    expect(document.activeElement).toBe(
      nth(within(tree).getAllByRole("treeitem"), 0),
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
    fireEvent.keyDown(parity, { key: "Enter" });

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
});
