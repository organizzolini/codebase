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

const LUNAR: CascaderNode[] = [
  {
    children: [
      {
        children: [
          { label: "New", value: "new" },
          { label: "Full", value: "full" },
        ],
        label: "Phase",
        value: "phase",
      },
      { label: "Apogee", value: "apogee" },
    ],
    label: "Lunar",
    value: "lunar",
  },
];

/**
 * Focuses the search box and moves down a number of rows; returns the box.
 */
function focusRow(downs: number): HTMLElement {
  const input = screen.getByPlaceholderText("Group by");

  fireEvent.focus(input);

  for (let press = 0; press < downs; press += 1) {
    fireEvent.keyDown(input, { key: "ArrowDown" });
  }

  return input;
}

/**
 * Renders the tree with every parent boxed; Lunar is no pick of its own, Phase is.
 */
function renderTree(
  value: string[],
  onValueChange: (value: string[]) => void = () => {},
  defaultExpanded: string[] = ["lunar"],
): void {
  render(
    <QueryCascader
      defaultExpanded={defaultExpanded}
      items={LUNAR}
      mode="tree"
      onValueChange={onValueChange}
      placeholder="Group by"
      selectable={(node) => node.value !== "lunar"}
      value={value}
      branchBoxes
      branchSplit
      multiple
      parentBoxes
    />,
  );
}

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

  describe("left arrow on nested parents", () => {
    it("closes an open parent itself and keeps the one above open", async () => {
      renderTree([], () => {}, ["lunar", "phase"]);
      fireEvent.keyDown(focusRow(2), { key: "ArrowLeft" });

      await waitFor(() => {
        expect(screen.queryByText("New")).toBeNull();
      });

      expect(screen.queryByText("Phase")).not.toBeNull();
      expect(screen.queryByText("Apogee")).not.toBeNull();
    });

    it("closes the parent above a closed parent", async () => {
      renderTree([], () => {}, ["lunar"]);
      fireEvent.keyDown(focusRow(2), { key: "ArrowLeft" });

      await waitFor(() => {
        expect(screen.queryByText("Apogee")).toBeNull();
      });
    });

    it("closes the parent above a leaf", async () => {
      renderTree([], () => {}, ["lunar", "phase"]);
      fireEvent.keyDown(focusRow(3), { key: "ArrowLeft" });

      await waitFor(() => {
        expect(screen.queryByText("New")).toBeNull();
      });

      expect(screen.queryByText("Apogee")).not.toBeNull();
    });
  });

  describe("a tree with parent boxes", () => {
    it("opens and closes a parent from its name without changing the picks", async () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      renderTree([], onValueChange);

      expect(screen.queryByText("Apogee")).not.toBeNull();

      fireEvent.click(screen.getByText("Lunar"));

      await waitFor(() => {
        expect(screen.queryByText("Apogee")).toBeNull();
      });

      fireEvent.click(screen.getByText("Lunar"));

      await waitFor(() => {
        expect(screen.queryByText("Apogee")).not.toBeNull();
      });

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("opens a parent that is a pick from its name, and picks it from its box", () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      renderTree([], onValueChange);
      fireEvent.click(screen.getByText("Phase"));

      expect(onValueChange).not.toHaveBeenCalled();
      expect(screen.queryByText("Full")).not.toBeNull();

      fireEvent.click(screen.getByRole("checkbox", { name: "Pick Phase" }));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["phase"]);
    });

    it("opens a parent from Enter on its highlighted row, and picks it from its box's Enter", async () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      renderTree([], onValueChange);

      const input = screen.getByPlaceholderText("Group by");

      fireEvent.focus(input);
      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "Enter" });

      await waitFor(() => {
        expect(screen.queryByText("Apogee")).toBeNull();
      });

      expect(onValueChange).not.toHaveBeenCalled();
      expect(
        screen
          .getByRole("checkbox", { name: "Pick Lunar" })
          .getAttribute("tabindex"),
      ).toBe("-1");
    });

    it("makes the box of a parent that is a pick focusable, and its Enter and Space keys picks", () => {
      renderTree([]);

      const box = screen.getByRole("checkbox", { name: "Pick Phase" });

      expect(box.getAttribute("tabindex")).toBe("0");
      expect(box.getAttribute("aria-disabled")).toBeNull();
    });

    it("grays the box of a parent that is no pick, and ignores a press on it", () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      renderTree([], onValueChange);

      const box = screen.getByRole("checkbox", { name: "Pick Lunar" });

      expect(box.getAttribute("aria-disabled")).toBe("true");
      expect(box.className).toContain("opacity-50");

      fireEvent.click(box);

      expect(onValueChange).not.toHaveBeenCalled();
      expect(screen.queryByText("Apogee")).not.toBeNull();
    });

    it("keeps the grayed box empty whatever is picked beneath, and shows it on the split button and the count", () => {
      renderTree(["new"]);

      expect(
        screen.getByRole("checkbox", { name: "Pick Lunar" }).dataset["state"],
      ).toBe("empty");
      expect(
        screen
          .getByRole("checkbox", { name: "Pick Lunar" })
          .getAttribute("aria-checked"),
      ).toBe("false");
      expect(
        screen.getByRole("checkbox", { name: "Pick Phase" }).dataset["state"],
      ).toBe("empty");
      expect(
        screen.getByRole("button", { name: /all 3 beneath Lunar/ }).dataset[
          "state"
        ],
      ).toBe("some");
      expect(
        screen
          .getByRole("button", { name: /all 2 beneath Phase/ })
          .getAttribute("aria-pressed"),
      ).toBe("mixed");
      expect(
        screen.getAllByText("1/3").map((node) => node.dataset["slot"]),
      ).toStrictEqual(["branch-count"]);
      expect(screen.getByText("1/2")).not.toBeNull();
    });

    it("fills the split button and counts every leaf once all are picked, with the boxes still empty", () => {
      renderTree(["new", "full", "apogee"]);

      expect(
        screen.getByRole("checkbox", { name: "Pick Lunar" }).dataset["state"],
      ).toBe("empty");
      expect(
        screen.getByRole("checkbox", { name: "Pick Phase" }).dataset["state"],
      ).toBe("empty");
      expect(
        screen.getByRole("button", { name: /Deselect all 3 beneath Lunar/ })
          .dataset["state"],
      ).toBe("all");
      expect(screen.getByText("3/3")).not.toBeNull();
      expect(screen.getByText("2/2")).not.toBeNull();
    });

    it("draws no count while nothing beneath a parent is picked", () => {
      renderTree([]);

      expect(
        screen.getByRole("button", { name: /Select all 3 beneath Lunar/ })
          .dataset["state"],
      ).toBe("none");
      expect(document.querySelector("[data-slot=branch-count]")).toBeNull();
    });

    it("shows a parent that is picked ticked", () => {
      renderTree(["phase"]);

      expect(
        screen.getByRole("checkbox", { name: "Pick Phase" }).dataset["state"],
      ).toBe("checked");
      expect(
        screen.getByRole("checkbox", { name: "Pick Lunar" }).dataset["state"],
      ).toBe("empty");
    });

    it("keeps a parent's own pick when a leaf is picked, and the split button still picks every leaf", () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      renderTree(["phase"], onValueChange);
      fireEvent.click(screen.getByText("Apogee"));

      expect(onValueChange).toHaveBeenCalledWith(
        expect.arrayContaining(["phase", "apogee"]),
      );

      onValueChange.mockClear();
      fireEvent.click(
        screen.getByRole("button", { name: "Select all 3 beneath Lunar" }),
      );

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([
        "phase",
        "new",
        "full",
        "apogee",
      ]);
    });

    it("clears a picked parent from its box", () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      renderTree(["phase", "apogee"], onValueChange);
      fireEvent.click(screen.getByRole("checkbox", { name: "Pick Phase" }));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["apogee"]);
    });

    it("leaves a box that is no pick without a press, and picks its leaves only from the split button", () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      renderTree([], onValueChange);
      fireEvent.click(screen.getByRole("checkbox", { name: "Pick Lunar" }));

      expect(onValueChange).not.toHaveBeenCalled();

      fireEvent.click(
        screen.getByRole("button", { name: "Select all 3 beneath Lunar" }),
      );

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([
        "new",
        "full",
        "apogee",
      ]);
    });
  });
});
