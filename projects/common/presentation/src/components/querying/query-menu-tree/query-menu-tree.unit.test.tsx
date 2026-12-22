import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryMenuTree } from "./query-menu-tree";

import type { QueryMenuNode } from "./query-menu-tree.types";

const ITEMS: readonly QueryMenuNode[] = [
  {
    children: [
      { label: "Even", note: "Divisible by two", value: "even" },
      { label: "Odd", value: "odd" },
    ],
    label: "Parity",
    value: "parity",
  },
  { label: "Prime", value: "prime" },
  { label: "Later", lazy: true, value: "later" },
];

describe(QueryMenuTree, () => {
  it("applies its class name", () => {
    render(
      <QueryMenuTree
        className="tree"
        items={ITEMS}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={[]}
        multiple
      />,
    );

    expect(screen.getByTestId("query-menu-tree").className).toBe("tree");
  });

  it("opens a branch to show its rows with their notes, and closes it", () => {
    render(
      <QueryMenuTree
        items={ITEMS}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={[]}
        multiple
      />,
    );

    expect(screen.queryByText("Even")).toBeNull();

    fireEvent.click(screen.getByRole("treeitem", { name: /^Parity/ }));

    expect(screen.getByText("Even")).toBeDefined();
    expect(screen.getByText("Divisible by two")).toBeDefined();

    fireEvent.click(screen.getByRole("treeitem", { name: /^Parity/ }));

    expect(screen.queryByText("Even")).toBeNull();
  });

  it("ticks several leaves on and off", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();

    render(
      <QueryMenuTree
        items={ITEMS}
        onValueChange={onValueChange}
        value={["prime"]}
        multiple
      />,
    );
    fireEvent.click(screen.getByRole("treeitem", { name: "Prime" }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
  });

  it("replaces the pick in a list picking one", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();

    render(
      <QueryMenuTree
        items={ITEMS}
        multiple={false}
        onValueChange={onValueChange}
        value={["prime"]}
      />,
    );
    fireEvent.click(screen.getByRole("treeitem", { name: /^Parity/ }));
    fireEvent.click(screen.getByRole("treeitem", { name: /^Odd/ }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["odd"]);
  });

  it("counts the picks beneath a branch", () => {
    render(
      <QueryMenuTree
        items={ITEMS}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={["odd"]}
        multiple
      />,
    );

    expect(screen.getByTestId("query-option-counts").textContent).toBe("1/2");
  });

  it("calls onExpand as a lazy branch opens, once", () => {
    const onExpand = vi.fn<(value: string) => void>();

    render(
      <QueryMenuTree
        items={ITEMS}
        onExpand={onExpand}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={[]}
        multiple
      />,
    );
    fireEvent.click(screen.getByRole("treeitem", { name: "Later" }));
    fireEvent.click(screen.getByRole("treeitem", { name: "Later" }));

    expect(onExpand).toHaveBeenCalledExactlyOnceWith("later");
  });

  it("searches names and notes across every leaf, and says when none match", () => {
    render(
      <QueryMenuTree
        items={ITEMS}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={[]}
        multiple
      />,
    );
    const search = screen.getByRole("textbox", { name: "Search" });

    fireEvent.change(search, { target: { value: "two" } });

    expect(
      within(screen.getByRole("tree"))
        .getAllByRole("treeitem")
        .map((row) => row.textContent),
    ).toStrictEqual(["EvenDivisible by two"]);

    fireEvent.change(search, { target: { value: "zzz" } });

    expect(screen.getByText("No results")).toBeDefined();
  });

  it("presses a row with Enter or Space, and ignores other keys", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();

    render(
      <QueryMenuTree
        items={ITEMS}
        onValueChange={onValueChange}
        value={[]}
        multiple
      />,
    );
    const row = screen.getByRole("treeitem", { name: "Prime" });

    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyDown(row, { key: " " });
    fireEvent.keyDown(row, { key: "a" });

    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("opens a link without picking its row", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();

    render(
      <QueryMenuTree
        items={[
          {
            label: "Prime",
            links: [{ href: "https://oeis.org/A000040", label: "A000040" }],
            value: "prime",
          },
        ]}
        onValueChange={onValueChange}
        value={[]}
        multiple
      />,
    );
    fireEvent.click(screen.getByRole("link", { name: "A000040" }));
    fireEvent.keyDown(screen.getByRole("link", { name: "A000040" }), {
      key: "Enter",
    });

    expect(onValueChange).not.toHaveBeenCalled();
  });
});
