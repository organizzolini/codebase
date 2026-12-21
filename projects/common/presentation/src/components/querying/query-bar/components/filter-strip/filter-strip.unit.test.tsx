import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { QueryBar } from "../../query-bar";
import { CATALOG, EMPTY_QUERY } from "../../query-bar.fixtures";

import type { QueryState } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Functions

/** The bar over a query it keeps, which it writes out beside itself. */
function Harness(): ReactNode {
  const [value, setValue] = useState<QueryState>(EMPTY_QUERY);

  return (
    <>
      <QueryBar
        catalog={CATALOG}
        onChange={setValue}
        value={value}
      />
      <output data-testid="filtering">{JSON.stringify(value.filtering)}</output>
    </>
  );
}

/** The filter tree the harness holds. */
function readFiltering(): unknown {
  return JSON.parse(screen.getByTestId("filtering").textContent);
}

/** Opens the nth trigger by name, presses the rows in order, and waits for the menu to close. */
async function add(
  trigger: string,
  index: number,
  rows: readonly (RegExp | string)[],
): Promise<void> {
  const strip = screen.getByRole("group", { name: "Filter" });

  fireEvent.click(within(strip).getAllByRole("button", { name: trigger })[index] as HTMLElement);

  const tree = await screen.findByRole("tree");

  for (const row of rows) {
    fireEvent.click(within(tree).getByRole("treeitem", { name: row }));
  }

  await waitFor(() => {
    expect(screen.queryByRole("tree")).toBeNull();
  });
}

/** Presses the nth button of a name within the filter strip. */
function pressNth(name: string, index: number): void {
  fireEvent.click(
    within(screen.getByRole("group", { name: "Filter" })).getAllByRole("button", {
      name,
    })[index] as HTMLElement,
  );
}

describe("FilterStrip", () => {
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
    fireEvent.change(screen.getByLabelText("Digits start"), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText("Digits start"), {
      target: { value: "" },
    });

    expect(readFiltering()).toStrictEqual({
      root: { and: [{ range: { field: "digits" } }] },
    });
  });

  it("removes a leaf, a NOT with its child, and the whole filter", async () => {
    render(<Harness />);

    await add("Filter", 0, [/^Filter/, /^Parity/, /^Even/]);
    await add("Add to group", 0, [/^Filter/, /^Parity/, /^Odd/]);
    pressNth("Negate", 1);
    pressNth("Remove", 1);
    pressNth("Remove", 1);

    expect(readFiltering()).toStrictEqual({ root: { and: [] } });

    pressNth("Remove", 0);

    expect(screen.getByTestId("filtering").textContent).toBe("");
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
});
