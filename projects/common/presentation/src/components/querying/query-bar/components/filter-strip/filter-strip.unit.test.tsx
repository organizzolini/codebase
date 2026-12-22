import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QueryBar } from "../../query-bar";
import { CATALOG, EMPTY_QUERY } from "../../query-bar.fixtures";

import type { QueryFilterNode, QueryState } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Functions

/** Every query the bar handed over, in order. */
const emitted: QueryState[] = [];

/** Opens the nth trigger by name, presses the rows in order, and waits for the menu to close. */
async function add(
  trigger: string,
  index: number,
  rows: readonly (RegExp | string)[],
): Promise<void> {
  const strip = screen.getByRole("group", { name: "Filter" });

  fireEvent.click(
    nth(within(strip).getAllByRole("button", { name: trigger }), index),
  );

  const tree = await screen.findByRole("tree");

  for (const row of rows) {
    fireEvent.click(within(tree).getByRole("treeitem", { name: row }));
  }

  await waitFor(() => {
    expect(screen.queryByRole("tree")).toBeNull();
  });
}

/** Fails unless every query the bar handed over holds a valid tree. */
function expectValid(): void {
  expect(
    emitted.every(
      (query) => query.filtering === undefined || isValid(query.filtering.root),
    ),
  ).toBe(true);
}

/** The bar over a query it keeps, which it writes out beside itself. */
function Harness(): ReactNode {
  const [value, setValue] = useState<QueryState>(EMPTY_QUERY);

  return (
    <>
      <QueryBar
        catalog={CATALOG}
        onChange={(next) => {
          emitted.push(next);
          setValue(next);
        }}
        value={value}
      />
      <output data-testid="filtering">{JSON.stringify(value.filtering)}</output>
    </>
  );
}

/** Whether a tree is one the API accepts: groups have children, ranges a start or an end and start not after end. */
function isValid(node: QueryFilterNode): boolean {
  if ("filter" in node) {
    return true;
  }

  if ("range" in node) {
    const { end, start } = node.range;

    return (
      (start !== undefined || end !== undefined) &&
      (start === undefined || end === undefined || start <= end)
    );
  }

  const children =
    "not" in node ? [node.not] : "and" in node ? node.and : node.or;

  return children.length > 0 && children.every((child) => isValid(child));
}

/** The item at an index, which the test has already shown is there. */
function nth<T>(items: readonly T[], index: number): T {
  const item = items[index];

  if (item === undefined) {
    throw new Error(`Nothing at ${index}`);
  }

  return item;
}

/** Presses the nth button of a name within the filter strip. */
function pressNth(name: string, index: number): void {
  fireEvent.click(
    nth(
      within(screen.getByRole("group", { name: "Filter" })).getAllByRole(
        "button",
        { name },
      ),
      index,
    ),
  );
}

/** The filter tree the harness holds, undefined when it holds none. */
function readFiltering(): unknown {
  const text = screen.getByTestId("filtering").textContent;

  return text === "" ? undefined : JSON.parse(text);
}

/** Types into a range's box. */
function setBound(name: string, text: string): void {
  fireEvent.change(screen.getByLabelText(name), { target: { value: text } });
}

describe("filterStrip", () => {
  beforeEach(() => {
    emitted.length = 0;
  });

  it("starts with no filter and adds a filter under an AND root", async () => {
    render(<Harness />);

    await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);

    expect(readFiltering()).toStrictEqual({
      root: { and: [{ filter: "parity/even" }] },
    });
  });

  it("builds a nested AND, OR and NOT tree with filter and range leaves", async () => {
    render(<Harness />);

    await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
    await add("Add to group", 0, [/^Range/, /^Digits/]);
    await add("Add to group", 0, [/^OR group/]);
    await add("Add to group", 1, [/^Filter/, /^Parity/, /^Odd/]);
    fireEvent.change(screen.getByLabelText("Digits start"), {
      target: { value: "10" },
    });
    fireEvent.change(screen.getByLabelText("Digits end"), {
      target: { value: "99" },
    });
    pressNth("Negate", 3);

    expect(readFiltering()).toStrictEqual({
      root: {
        and: [
          { filter: "parity/even" },
          { range: { end: 99, field: "digits", start: 10 } },
          { or: [{ not: { filter: "parity/odd" } }] },
        ],
      },
    });
  });

  it("switches a group between AND and OR, and unwraps a NOT", async () => {
    render(<Harness />);

    await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
    pressNth("Switch to OR", 0);
    pressNth("Negate", 0);

    expect(readFiltering()).toStrictEqual({
      root: { or: [{ not: { filter: "parity/even" } }] },
    });

    pressNth("Unwrap NOT", 0);
    pressNth("Switch to AND", 0);

    expect(readFiltering()).toStrictEqual({
      root: { and: [{ filter: "parity/even" }] },
    });
  });

  it("opens a bound by emptying its box", async () => {
    render(<Harness />);

    await add("Filter", 0, [/^Range/, /^Digits/]);
    setBound("Digits start", "5");

    expect(readFiltering()).toStrictEqual({
      root: { and: [{ range: { field: "digits", start: 5 } }] },
    });

    setBound("Digits start", "");

    expect(readFiltering()).toBeUndefined();
  });

  it("removes a leaf, a NOT with its child, and the whole filter", async () => {
    render(<Harness />);

    await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
    await add("Add to group", 0, [/^Filter/, /^Parity/, /^Odd/]);
    pressNth("Negate", 1);
    pressNth("Remove", 1);
    pressNth("Remove", 1);

    expect(readFiltering()).toBeUndefined();

    pressNth("Remove", 0);

    expect(readFiltering()).toBeUndefined();
  });

  it("adds beside a root that is a lone leaf by grouping both under an AND", async () => {
    const onChange = vi.fn<(next: QueryState) => void>();

    render(
      <QueryBar
        catalog={CATALOG}
        onChange={onChange}
        value={{
          ...EMPTY_QUERY,
          filtering: { root: { filter: "parity/even" } },
        }}
      />,
    );
    await add("Filter", 0, [/^Filter/, /^Parity/, /^Odd/]);

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...EMPTY_QUERY,
      filtering: {
        root: { and: [{ filter: "parity/even" }, { filter: "parity/odd" }] },
      },
    });
  });

  it("names a filter by its slug when the catalog does not hold it", () => {
    render(
      <QueryBar
        catalog={CATALOG}
        onChange={() => {}}
        value={{
          ...EMPTY_QUERY,
          filtering: { root: { filter: "parity/other" } },
        }}
      />,
    );

    expect(screen.getByRole("button", { name: "parity/other" })).toBeDefined();
  });

  describe("emitting only a valid tree", () => {
    it("holds a new AND group as a draft until it has a child", async () => {
      render(<Harness />);

      await add("Filter", 0, [/^AND group/]);

      expect(
        screen.getAllByRole("button", { name: "Add to group" }),
      ).toHaveLength(2);
      expect(emitted).toHaveLength(0);

      await add("Add to group", 1, [/^Filter/, /^Parity/, /^Even/]);

      expect(readFiltering()).toStrictEqual({
        root: { and: [{ and: [{ filter: "parity/even" }] }] },
      });

      expectValid();
    });

    it("holds a new OR group, and a NOT group, as drafts", async () => {
      render(<Harness />);

      await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
      await add("Add to group", 0, [/^OR group/]);
      await add("Add to group", 0, [/^NOT group/]);

      expect(emitted).toHaveLength(1);
      expect(
        screen.getAllByRole("button", { name: "Unwrap NOT" }),
      ).toHaveLength(1);

      expectValid();
    });

    it("holds a new range as a draft until it has a bound", async () => {
      render(<Harness />);

      await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
      await add("Add to group", 0, [/^Range/, /^Digits/]);

      expect(emitted).toHaveLength(1);

      setBound("Digits start", "10");

      expect(readFiltering()).toStrictEqual({
        root: {
          and: [
            { filter: "parity/even" },
            { range: { field: "digits", start: 10 } },
          ],
        },
      });

      expectValid();
    });

    it("drops a range whose bounds are both cleared", async () => {
      render(<Harness />);

      await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
      await add("Add to group", 0, [/^Range/, /^Digits/]);
      setBound("Digits start", "10");
      setBound("Digits end", "20");
      setBound("Digits start", "");
      setBound("Digits end", "");

      expect(readFiltering()).toStrictEqual({
        root: { and: [{ filter: "parity/even" }] },
      });

      expectValid();
    });

    it("drops a range whose start is after its end, and keeps it once repaired", async () => {
      render(<Harness />);

      await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
      await add("Add to group", 0, [/^Range/, /^Digits/]);
      setBound("Digits end", "5");
      setBound("Digits start", "9");

      expect(readFiltering()).toStrictEqual({
        root: { and: [{ filter: "parity/even" }] },
      });

      setBound("Digits start", "2");

      expect(readFiltering()).toStrictEqual({
        root: {
          and: [
            { filter: "parity/even" },
            { range: { end: 5, field: "digits", start: 2 } },
          ],
        },
      });

      expectValid();
    });

    it("removes the filter when its last child is removed, and a group left empty beneath", async () => {
      render(<Harness />);

      await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
      await add("Add to group", 0, [/^OR group/]);
      await add("Add to group", 1, [/^Filter/, /^Parity/, /^Odd/]);
      pressNth("Remove", 3);

      expect(readFiltering()).toStrictEqual({
        root: { and: [{ filter: "parity/even" }] },
      });

      pressNth("Remove", 1);

      expect(readFiltering()).toBeUndefined();

      expectValid();
    });

    it("takes a tree the parent sets in place of the draft", () => {
      const catalog = CATALOG;
      const { rerender } = render(
        <QueryBar
          catalog={catalog}
          onChange={() => {}}
          value={EMPTY_QUERY}
        />,
      );

      rerender(
        <QueryBar
          catalog={catalog}
          onChange={() => {}}
          value={{
            ...EMPTY_QUERY,
            filtering: { root: { filter: "parity/odd" } },
          }}
        />,
      );

      expect(screen.getByRole("button", { name: "Odd" })).toBeDefined();
    });
  });
});
