import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryBar } from "./query-bar";
import { CATALOG, EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";

import type { QueryState } from "./query-bar.types";

// 🔐 Private Functions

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

/** Opens a strip's menu and returns its tree. */
async function openMenu(strip: string): Promise<HTMLElement> {
  fireEvent.click(
    within(screen.getByRole("group", { name: strip })).getAllByRole(
      "button",
    )[0] as HTMLElement,
  );

  return screen.findByRole("tree");
}

/** Presses a button of a strip, by its name. */
function pressButton(strip: string, name: string): void {
  fireEvent.click(
    within(screen.getByRole("group", { name: strip })).getByRole("button", {
      name,
    }),
  );
}

/** Presses a row of an open tree, by the start of its name. */
function press(tree: HTMLElement, name: RegExp | string): void {
  fireEvent.click(within(tree).getByRole("treeitem", { name }));
}

/** The query the one change handed over. */
function changed(onChange: (next: QueryState) => void): QueryState {
  expect(onChange).toHaveBeenCalledTimes(1);

  return vi.mocked(onChange).mock.calls[0]?.[0] as QueryState;
}

describe(QueryBar, () => {
  it("draws the eight strips in order", () => {
    renderBar(EMPTY_QUERY);

    expect(
      screen.getAllByTestId("query-strip").map((strip) =>
        strip.getAttribute("aria-label"),
      ),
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

  it("emits a view, then clears it by picking it again or by its button", async () => {
    const onChange = renderBar(EMPTY_QUERY);

    press(await openMenu("View"), "Detail");

    expect(changed(onChange)).toStrictEqual({
      ...EMPTY_QUERY,
      viewing: { view: "detail" },
    });
  });

  it("clears the picked view", async () => {
    const onChange = renderBar(FULL_QUERY);
    const { viewing: _viewing, ...withoutView } = FULL_QUERY;

    press(await openMenu("View"), "Overview");

    expect(changed(onChange)).toStrictEqual(withoutView);
  });

  it("clears the picked view from its button", () => {
    const onChange = renderBar(FULL_QUERY);
    const { viewing: _viewing, ...withoutView } = FULL_QUERY;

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
      (screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(screen.getByText("Page 1")).toBeDefined();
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
      ...FULL_QUERY,
      grouping: { levels: ["parity", "primes"] },
    });
  });

  it("removes a group level from its button, and drops an empty grouping", () => {
    const onChange = renderBar(FULL_QUERY);
    const { grouping: _grouping, ...withoutGrouping } = FULL_QUERY;

    pressButton("Group", "Remove Parity");

    expect(changed(onChange)).toStrictEqual(withoutGrouping);
  });

  it("adds a sort level ascending after the ones it has", async () => {
    const onChange = renderBar(FULL_QUERY);

    press(await openMenu("Sort"), /^Parity/);

    expect(changed(onChange)).toStrictEqual({
      ...FULL_QUERY,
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
    const { sorting: _sorting, ...withoutSorting } = FULL_QUERY;

    pressButton("Sort", "Sorted by Digits, ascending");
    pressButton("Sort", "Remove Digits");

    expect(onChange).toHaveBeenNthCalledWith(1, {
      ...FULL_QUERY,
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

  it("does not fail when no one loads filters", async () => {
    renderBar(EMPTY_QUERY);
    const tree = await openMenu("Filter");

    press(tree, /^Filter/);
    press(tree, /^Primes/);

    expect(within(tree).getByRole("treeitem", { name: /^Primes/ })).toBeDefined();
  });
});
