import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryPager } from "./query-pager";

// 🔐 Private Functions

/** A pager button by its name. */
function button(name: RegExp | string): HTMLButtonElement {
  return screen.getByRole<HTMLButtonElement>("button", { name });
}

/** Whether a step says it cannot be taken. */
function isOff(step: HTMLElement): boolean {
  return step.getAttribute("aria-disabled") === "true";
}

/** Renders a pager and returns what its changes call. */
function renderPager(
  place: Readonly<{ page: number; size: number; total: number | undefined }>,
): (pagination: { page: number; size: number }) => void {
  const onChange = vi.fn<(next: { page: number; size: number }) => void>();

  render(
    <QueryPager
      {...place}
      onChange={onChange}
      title="Even"
    />,
  );

  return onChange;
}

describe(QueryPager, () => {
  it.each([
    [1, 2488, "1 to 50 of 2,488", false, true],
    [50, 2488, "2,451 to 2,488 of 2,488", true, false],
    [1, 0, "0 of 0", false, false],
    [3, undefined, "Page 3", true, true],
    [10, 60, "0 of 60", true, false],
    [3, 100, "0 of 100", true, false],
  ])(
    "draws page %i of %s rows as %s",
    (page, total, range, hasPrevious, hasNext) => {
      renderPager({ page, size: 50, total });

      expect(button(`Even ${range}`).textContent).toBe(range);
      expect(isOff(button("Previous page"))).toBe(!hasPrevious);
      expect(isOff(button("Next page"))).toBe(!hasNext);
    },
  );

  it("keeps a step that cannot be taken focusable, pressing nothing", () => {
    const onChange = renderPager({ page: 2, size: 50, total: 60 });
    const next = button("Next page");

    next.focus();
    fireEvent.click(next);

    expect(next.hasAttribute("disabled")).toBe(false);
    expect(document.activeElement).toBe(next);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("steps a page each way", () => {
    const onChange = renderPager({ page: 2, size: 25, total: 100 });

    fireEvent.click(button("Previous page"));
    fireEvent.click(button("Next page"));

    expect(onChange).toHaveBeenNthCalledWith(1, { page: 1, size: 25 });
    expect(onChange).toHaveBeenNthCalledWith(2, { page: 3, size: 25 });
  });

  it("opens the sizes and every page, outside a strip too", async () => {
    const onChange = renderPager({ page: 2, size: 25, total: 60 });

    fireEvent.click(button(/^Even 26/));
    const tree = await screen.findByRole("tree");

    expect(
      within(screen.getByRole("group", { name: "Rows per page" }))
        .getAllByRole("button")
        .map((size) => [size.textContent, size.getAttribute("aria-pressed")]),
    ).toStrictEqual([
      ["25", "true"],
      ["50", "false"],
      ["100", "false"],
    ]);
    expect(
      within(tree)
        .getAllByRole("treeitem")
        .map((row) => [row.textContent, row.getAttribute("aria-selected")]),
    ).toStrictEqual([
      ["1 to 25", "false"],
      ["26 to 50", "true"],
      ["51 to 60", "false"],
    ]);

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "51" } });
    fireEvent.click(within(tree).getByRole("treeitem", { name: "51 to 60" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ page: 3, size: 25 });
  });

  it("lists many pages in branches, the current page's open", async () => {
    const onChange = renderPager({ page: 251, size: 50, total: 1_000_000 });

    fireEvent.click(button(/^Even 12,501/));
    const tree = await screen.findByRole("tree");
    const rows = within(tree).getAllByRole("treeitem");

    // 200 branches of 100 pages, and the open one's pages.
    expect(rows).toHaveLength(300);
    expect(rows.slice(1, 4).map((row) => row.textContent)).toStrictEqual([
      "5,001 to 10,000",
      expect.stringContaining("10,001 to 15,000"),
      "10,001 to 10,050",
    ]);

    fireEvent.click(
      within(tree).getByRole("treeitem", { name: "12,551 to 12,600" }),
    );

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ page: 252, size: 50 });
  });

  it("searches every page of many, showing the first matches", async () => {
    const onChange = renderPager({ page: 1, size: 50, total: 1_000_000 });

    fireEvent.click(button(/^Even 1 /));
    const search = await screen.findByRole("combobox");

    fireEvent.change(search, { target: { value: "1" } });

    expect(screen.getAllByRole("treeitem")).toHaveLength(200);
    expect(screen.getByRole("status").textContent).toBe(
      "Showing the first 200 matches.",
    );

    fireEvent.change(search, { target: { value: "999,951" } });
    fireEvent.click(
      screen.getByRole("treeitem", { name: "999,951 to 1,000,000" }),
    );

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      page: 20_000,
      size: 50,
    });
  });

  it("returns to the first page for another size, and not for the same", async () => {
    const onChange = renderPager({ page: 2, size: 25, total: 60 });

    fireEvent.click(button(/^Even 26/));
    fireEvent.click(await screen.findByRole("button", { name: "25" }));

    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(button(/^Even 26/));
    fireEvent.click(await screen.findByRole("button", { name: "100" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ page: 1, size: 100 });
  });

  it("changes nothing when the current page is picked", async () => {
    const onChange = renderPager({ page: 1, size: 25, total: 60 });

    fireEvent.click(button(/^Even 1 /));
    fireEvent.click(await screen.findByRole("treeitem", { name: "1 to 25" }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("offers only the sizes while the total is unknown", async () => {
    renderPager({ page: 3, size: 25, total: undefined });

    fireEvent.click(button("Even Page 3"));

    await expect(
      screen.findByRole("button", { name: "100" }),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("tree")).toBeNull();
  });

  it("gives a step that cannot be taken no pointer and no hover", () => {
    renderPager({ page: 1, size: 50, total: 60 });

    expect(button("Previous page").className).toContain(
      "data-disabled:pointer-events-none",
    );
  });

  it("steps back from a page past the last to the last", () => {
    const onChange = renderPager({ page: 999, size: 50, total: 60 });

    fireEvent.click(button("Previous page"));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ page: 2, size: 50 });
  });
});
