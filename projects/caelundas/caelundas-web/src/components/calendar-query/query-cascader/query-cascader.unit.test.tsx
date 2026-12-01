import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryCascader } from "./query-cascader";

import type { CascaderNode } from "@codebase/presentation";

const ITEMS: CascaderNode[] = [
  {
    children: [
      { label: "Ascending", value: "name:asc" },
      { label: "Descending", value: "name:desc" },
    ],
    label: "Name",
    value: "name",
  },
  { label: "Default order", value: "default" },
];

describe(QueryCascader, () => {
  it("grays a row that cannot be ticked, with no box, and keeps a branch of ticks split", () => {
    render(
      <QueryCascader
        defaultExpanded={["name"]}
        items={ITEMS}
        onValueChange={() => {}}
        placeholder="Sort by"
        selectable={(node) => node.value !== "name"}
        value={[]}
        branchBoxes
        branchSplit
        multiple
      />,
    );

    const [name] = screen.getAllByRole("treeitem");

    expect(
      name
        ?.querySelector("[data-slot=unselectable-label]")
        ?.getAttribute("aria-disabled"),
    ).toBe("true");
    expect(
      name?.querySelector("[data-slot=cascader-item-checkbox]"),
    ).toBeNull();
    expect(
      name?.querySelector("[data-slot=branch-split-button]"),
    ).not.toBeNull();
    expect(
      screen
        .getAllByRole("treeitem")[1]
        ?.querySelector("[data-slot=cascader-item-checkbox]"),
    ).not.toBeNull();
  });

  it("applies its class name", () => {
    render(
      <QueryCascader
        className="query-cascader"
        items={ITEMS}
        onValueChange={() => {}}
        placeholder="Sort by"
        value={[]}
      />,
    );

    expect(screen.getByTestId("query-cascader").className).toBe(
      "query-cascader",
    );
  });

  it("lists the choices under a search box with the prompt", () => {
    render(
      <QueryCascader
        items={ITEMS}
        onValueChange={() => {}}
        placeholder="Sort by"
        value={[]}
      />,
    );

    expect(screen.getByPlaceholderText("Sort by")).toBeDefined();
    expect(screen.getAllByRole("treeitem")).toHaveLength(2);
  });

  it("reports the one picked, in a list of one", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();

    render(
      <QueryCascader
        items={ITEMS}
        onValueChange={onValueChange}
        placeholder="Sort by"
        value={[]}
      />,
    );
    fireEvent.click(screen.getByRole("treeitem", { name: /Default order/u }));

    expect(onValueChange).toHaveBeenCalledWith(["default"]);
  });

  it("ticks everything beneath a branch when several can be picked", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();

    render(
      <QueryCascader
        items={ITEMS}
        onValueChange={onValueChange}
        placeholder="Group by"
        value={[]}
        multiple
      />,
    );
    fireEvent.click(screen.getByText("Name"));

    expect(onValueChange).toHaveBeenCalledWith(
      expect.arrayContaining(["name", "name:asc", "name:desc"]),
    );
  });

  it("scrolls a branch to the top of the list when it opens", async () => {
    const scrollBy = vi.fn<(options: ScrollToOptions) => void>();

    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: false })),
    );
    render(
      <QueryCascader
        items={ITEMS}
        onValueChange={() => {}}
        placeholder="Sort by"
        value={[]}
      />,
    );
    const row = screen.getByRole("treeitem", { name: /Name/u });
    const viewport =
      row.closest('[data-slot="scroll-area-viewport"]') ?? document.body;

    Object.defineProperty(viewport, "scrollHeight", { value: 500 });
    Object.defineProperty(viewport, "scrollBy", { value: scrollBy });

    vi.spyOn(row, "getBoundingClientRect").mockReturnValue({
      top: 100,
    } as DOMRect);
    fireEvent.click(row);

    await waitFor(() => {
      expect(scrollBy).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "smooth" }),
      );
    });
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("gives a branch that cannot be ticked no checkbox slot, so only its leaves lead with a box", () => {
    const { container } = render(
      <QueryCascader
        defaultExpanded={["name"]}
        items={ITEMS}
        mode="tree"
        onValueChange={() => {}}
        placeholder="Filter by"
        selectable={(node) => node.value !== "name"}
        value={[]}
        multiple
      />,
    );

    expect(
      container.querySelectorAll('[data-slot="cascader-item-checkbox-spacer"]'),
    ).toHaveLength(0);
    expect(
      container.querySelectorAll('[data-slot="cascader-item-checkbox"]'),
    ).not.toHaveLength(0);
  });

  describe("left arrow", () => {
    function renderTree(): void {
      render(
        <QueryCascader
          defaultExpanded={["name"]}
          items={ITEMS}
          mode="tree"
          onValueChange={() => {}}
          placeholder="Filter by"
          value={[]}
        />,
      );
    }

    it("closes the parent of the focused leaf", async () => {
      renderTree();
      const input = screen.getByPlaceholderText("Filter by");

      fireEvent.focus(input);
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "ArrowLeft" });

      await waitFor(() => {
        expect(screen.getAllByRole("treeitem")).toHaveLength(2);
      });
    });

    it("leaves a top-level row to the list, which closes its own branch", async () => {
      renderTree();
      const input = screen.getByPlaceholderText("Filter by");

      fireEvent.focus(input);
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "ArrowLeft" });

      await waitFor(() => {
        expect(screen.getAllByRole("treeitem")).toHaveLength(2);
      });
    });
  });
});
