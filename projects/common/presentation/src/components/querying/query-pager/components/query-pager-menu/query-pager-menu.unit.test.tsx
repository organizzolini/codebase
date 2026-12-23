import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryPagerMenu } from "./query-pager-menu";

describe(QueryPagerMenu, () => {
  it("closes on a pick, and moves only when it goes somewhere else", () => {
    const onChange = vi.fn<(next: { page: number; size: number }) => void>();
    const onClose = vi.fn<() => void>();

    render(
      <QueryPagerMenu
        onChange={onChange}
        onClose={onClose}
        page={1}
        size={50}
        title="Page"
        total={60}
      />,
    );
    fireEvent.click(screen.getByRole("treeitem", { name: "1 to 50" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("treeitem", { name: "51 to 60" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ page: 2, size: 50 });
  });

  it("draws the given sizes, and picking one returns to the first page", () => {
    const onChange = vi.fn<(next: { page: number; size: number }) => void>();

    render(
      <QueryPagerMenu
        onChange={onChange}
        onClose={() => {}}
        page={2}
        size={20}
        sizes={[10, 20]}
        title="Page"
        total={60}
      />,
    );
    const sizes = within(
      screen.getByRole("group", { name: "Rows per page" }),
    ).getAllByRole("button");

    expect(sizes.map((size) => size.textContent)).toStrictEqual(["10", "20"]);

    fireEvent.click(screen.getByRole("button", { name: "10" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ page: 1, size: 10 });
  });

  it("lists every page of many rows", () => {
    render(
      <QueryPagerMenu
        onChange={() => {}}
        onClose={() => {}}
        page={1}
        size={100}
        sizes={[100]}
        title="Page"
        total={10_000}
      />,
    );

    expect(screen.getAllByRole("treeitem")).toHaveLength(100);
  });
});
