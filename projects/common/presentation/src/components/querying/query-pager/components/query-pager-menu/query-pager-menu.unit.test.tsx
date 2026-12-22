import { fireEvent, render, screen } from "@testing-library/react";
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
});
