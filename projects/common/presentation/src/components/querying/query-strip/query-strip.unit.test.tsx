import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Layers } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { QueryStrip } from "./query-strip";

import type {
  QueryFacetModel,
  QueryStripFold,
  QueryStripModel,
} from "./query-strip.types";

// 🔐 Private Functions

/** A menu of one row, which a test can open. */
function menuOf(label: string): QueryStripModel["menu"] {
  return {
    items: [{ label, value: label }],
    multiple: false,
    onValueChange: () => {},
    value: [],
  };
}

/** Opens a facet's ellipsis menu. */
async function openOptions(facet: string): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name: `${facet} options` }));

  return screen.findByRole("menu");
}

/** Renders a strip over the facets given. */
function renderStrip(
  facets: readonly QueryFacetModel[],
  fold?: QueryStripFold,
): void {
  render(
    <QueryStrip
      fold={fold}
      model={{ facets, icon: Layers, menu: menuOf("Added"), title: "Group" }}
    />,
  );
}

/** A fold, folded or not, whose calls a test can read. */
function toFold(isFolded: boolean): QueryStripFold {
  return {
    isFolded,
    onFold: vi.fn<() => void>(),
    onUnfold: vi.fn<() => void>(),
  };
}

/** The names of the menu's items, with whether each is disabled. */
function toItems(): [string, boolean][] {
  return screen
    .getAllByRole("menuitem")
    .map((item) => [
      item.textContent,
      item.getAttribute("aria-disabled") === "true",
    ]);
}

describe(QueryStrip, () => {
  it("has no ellipsis on a facet without options", () => {
    renderStrip([{ key: "a", label: "Parity" }]);

    expect(screen.queryByRole("button", { name: "Parity options" })).toBeNull();
  });

  it("draws the options that always show, disabled without a handler", async () => {
    renderStrip([{ key: "a", label: "Parity", options: {} }]);
    await openOptions("Parity");

    expect(toItems()).toStrictEqual([
      ["Move left", true],
      ["Move right", true],
      ["Only", true],
      ["Fold", true],
      ["Remove", true],
    ]);
  });

  it("draws the other options only with a handler, and calls it", async () => {
    const onExpandAll = vi.fn<() => void>();

    renderStrip([
      {
        key: "a",
        label: "Parity",
        options: {
          onAnother: () => {},
          onCollapseAll: () => {},
          onExpandAll,
          onReverse: () => {},
          reverseTo: "DESCENDING",
        },
      },
    ]);
    await openOptions("Parity");

    expect(toItems().map(([name]) => name)).toStrictEqual([
      "Collapse all",
      "Expand all",
      "Descending",
      "Add another",
      "Move left",
      "Move right",
      "Only",
      "Fold",
      "Remove",
    ]);

    fireEvent.click(screen.getByRole("menuitem", { name: "Expand all" }));

    expect(onExpandAll).toHaveBeenCalledTimes(1);
  });

  it("names the reverse option by the direction it goes to", async () => {
    renderStrip([
      {
        key: "a",
        label: "Parity",
        options: { onReverse: () => {}, reverseTo: "ASCENDING" },
      },
    ]);
    await openOptions("Parity");

    expect(screen.getByRole("menuitem", { name: "Ascending" })).toBeDefined();
  });

  it("folds from a facet's ellipsis", async () => {
    const fold = toFold(false);

    renderStrip([{ key: "a", label: "Parity", options: {} }], fold);
    await openOptions("Parity");
    fireEvent.click(screen.getByRole("menuitem", { name: "Fold" }));

    expect(fold.onFold).toHaveBeenCalledTimes(1);
  });

  it("folds its facets into a count that lists them and unfolds", () => {
    const fold = toFold(true);

    renderStrip(
      [
        { key: "a", label: "Parity" },
        { key: "b", label: "Primes" },
      ],
      fold,
    );
    const count = screen.getByRole("button", {
      name: "2 facets, unfold Group",
    });

    expect(count.getAttribute("title")).toBe("Parity, Primes");
    expect(screen.queryByRole("button", { name: "Parity" })).toBeNull();

    fireEvent.click(count);

    expect(fold.onUnfold).toHaveBeenCalledTimes(1);
  });

  it("counts one folded facet in the singular", () => {
    renderStrip([{ key: "a", label: "Parity" }], toFold(true));

    expect(
      screen.getByRole("button", { name: "1 facet, unfold Group" }),
    ).toBeDefined();
  });

  it("stays plain when folded with no facets", () => {
    renderStrip([], toFold(true));

    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("joins the opener only when something follows it", () => {
    renderStrip([]);
    const strip = screen.getByRole("group", { name: "Group" });

    expect(strip.querySelector("[data-attached]")).toBeNull();
  });

  it("marks the opener as joined to its facets", () => {
    renderStrip([{ key: "a", label: "Parity" }]);
    const strip = screen.getByRole("group", { name: "Group" });

    expect(strip.querySelector("[data-attached]")).not.toBeNull();
  });

  it("opens a segment's panel in place of a menu, which closes itself", async () => {
    renderStrip([
      {
        key: "a",
        label: "Parity",
        menu: menuOf("Row"),
        panel: (close) => (
          <button
            onClick={close}
            type="button"
          >
            Done
          </button>
        ),
      },
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Parity" }));
    const done = await screen.findByRole("button", { name: "Done" });

    expect(screen.queryByRole("tree")).toBeNull();

    fireEvent.click(done);

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Done" })).toBeNull();
    });
  });

  it("keeps one menu open at a time", async () => {
    renderStrip([
      { key: "a", label: "Parity", menu: menuOf("Row"), options: {} },
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Group" }));
    await screen.findByRole("treeitem", { name: "Added" });

    fireEvent.click(screen.getByRole("button", { name: "Parity" }));
    await screen.findByRole("treeitem", { name: "Row" });

    await waitFor(() => {
      expect(screen.queryByRole("treeitem", { name: "Added" })).toBeNull();
    });

    await openOptions("Parity");

    await waitFor(() => {
      expect(screen.queryByRole("treeitem", { name: "Row" })).toBeNull();
    });
  });
});
