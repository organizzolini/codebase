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

const CHECKABLE: readonly QueryMenuNode[] = [
  {
    checkable: true,
    children: [
      { label: "Even", value: "parity/even" },
      { label: "Odd", value: "parity/odd" },
    ],
    label: "Parity",
    value: "parity",
  },
  { checkable: true, label: "Primes", lazy: true, value: "primes" },
];

/** A branch row's box, its first. */
function box(name: RegExp): HTMLElement {
  const [found] = within(row(name)).getAllByTestId("query-option-box");

  if (found === undefined) {
    throw new Error(`No box beside ${name.source}`);
  }

  return found;
}

/** Renders the checkable tree and returns its handlers. */
function renderTree(value: readonly string[]): {
  onExpand: (value: string) => void;
  onValueChange: (value: string[]) => void;
} {
  const onExpand = vi.fn<(value: string) => void>();
  const onValueChange = vi.fn<(value: string[]) => void>();

  render(
    <QueryMenuTree
      items={CHECKABLE}
      onExpand={onExpand}
      onValueChange={onValueChange}
      value={value}
      multiple
    />,
  );

  return { onExpand, onValueChange };
}

/** A row by the start of its name. */
function row(name: RegExp): HTMLElement {
  return screen.getByRole("treeitem", { name });
}

/** Two branches holding rows of one name, one of them nested. */
const SHARED_NAMES: readonly QueryMenuNode[] = [
  {
    children: [{ label: "Venus", note: "Planet", value: "body/venus" }],
    label: "Body",
    value: "body",
  },
  {
    children: [
      {
        children: [{ label: "Venus", value: "benefic/venus" }],
        label: "Benefic",
        value: "benefic",
      },
    ],
    label: "Nature",
    value: "nature",
  },
];

/** Renders the shared names with a search typed. */
function search(
  options: Readonly<{ noteBranches?: boolean; pickOnEnter?: boolean }>,
  query = "venus",
): (value: string[]) => void {
  const onValueChange = vi.fn<(value: string[]) => void>();

  render(
    <QueryMenuTree
      {...options}
      items={SHARED_NAMES}
      onValueChange={onValueChange}
      value={[]}
      multiple
    />,
  );
  fireEvent.change(screen.getByRole("textbox"), { target: { value: query } });

  return onValueChange;
}

describe(QueryMenuTree, () => {
  it.each([true, false])(
    "puts focus in the search box when focusSearch is %s",
    (focusSearch) => {
      render(
        <QueryMenuTree
          focusSearch={focusSearch}
          items={ITEMS}
          onValueChange={() => {}}
          value={[]}
          multiple
        />,
      );

      expect(document.activeElement === screen.getByRole("textbox")).toBe(
        focusSearch,
      );
    },
  );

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

  describe("checkable branches", () => {
    it("picks the branch from its box without opening it", () => {
      const { onExpand, onValueChange } = renderTree([]);

      fireEvent.click(box(/^Primes/));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["primes"]);
      expect(onExpand).not.toHaveBeenCalled();
      expect(row(/^Primes/).getAttribute("aria-expanded")).toBe("false");
    });

    it("only opens and closes from a press elsewhere, Enter, Right and Left", () => {
      const { onValueChange } = renderTree([]);
      const parity = row(/^Parity/);

      fireEvent.click(parity);

      expect(parity.getAttribute("aria-expanded")).toBe("true");

      fireEvent.keyDown(parity, { key: "Enter" });

      expect(parity.getAttribute("aria-expanded")).toBe("false");

      fireEvent.keyDown(parity, { key: "ArrowRight" });
      fireEvent.keyDown(parity, { key: "ArrowLeft" });

      expect(parity.getAttribute("aria-expanded")).toBe("false");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("picks the branch with Space", () => {
      const { onValueChange } = renderTree(["parity"]);

      fireEvent.keyDown(row(/^Parity/), { key: " " });

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
      expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("false");
    });

    it.each([
      [[], "false", "unchecked"],
      [["parity"], "true", "checked"],
      [["parity/even"], "mixed", "indeterminate"],
    ])("draws the box for %j", (value, checked, state) => {
      renderTree(value);

      expect(row(/^Parity/).getAttribute("aria-checked")).toBe(checked);
      expect(box(/^Parity/).firstElementChild).toHaveProperty(
        "dataset.state",
        state,
      );
    });

    it("finds a checkable branch by searching, and picks it", () => {
      const { onValueChange } = renderTree(["parity/even"]);

      fireEvent.change(screen.getByRole("textbox"), {
        target: { value: "Parity" },
      });

      expect(row(/^Parity/).getAttribute("aria-checked")).toBe("mixed");

      fireEvent.click(row(/^Parity/));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith([
        "parity/even",
        "parity",
      ]);
    });
  });

  it("indents each depth under its parent, a leaf leaving room for a caret", () => {
    renderTree([]);
    fireEvent.click(row(/^Parity/));

    const [branch, leaf] = [row(/^Parity/), row(/^Even/)].map((item) => {
      const line = item.firstElementChild;

      return {
        head: line?.firstElementChild,
        indent: line?.getAttribute("style"),
      };
    });

    // The caret, or its room, leads both rows, so their boxes line up in turn.
    for (const head of [branch?.head, leaf?.head]) {
      expect(head?.classList.contains("size-4")).toBe(true);
      expect(head).not.toHaveProperty("dataset.state");
    }

    expect(branch?.indent).toBe("padding-inline-start: 0.5rem;");
    expect(leaf?.indent).toBe("padding-inline-start: 1.75rem;");
  });

  it("marks a partial branch mixed with nothing beneath it loaded", () => {
    render(
      <QueryMenuTree
        items={[
          {
            checkable: true,
            label: "Primes",
            lazy: true,
            partial: true,
            value: "primes",
          },
        ]}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={[]}
        multiple
      />,
    );

    expect(row(/^Primes/).getAttribute("aria-checked")).toBe("mixed");
  });

  describe("a value under two branches", () => {
    const two = [{ label: "Two", value: "two" }];
    const shared: readonly QueryMenuNode[] = [
      { children: two, label: "Even", value: "even" },
      { children: two, label: "Prime", value: "prime" },
    ];

    /** Renders the shared tree with both branches open unless told not to. */
    function renderShared(value: readonly string[], isOpen = true): void {
      render(
        <QueryMenuTree
          items={shared.map((node) => ({ ...node, defaultOpen: isOpen }))}
          onValueChange={vi.fn<(value: string[]) => void>()}
          value={value}
          multiple
        />,
      );
    }

    it("opens one branch and leaves the other closed", () => {
      renderShared([], false);
      fireEvent.click(row(/^Even/));

      expect(row(/^Prime/).getAttribute("aria-expanded")).toBe("false");
      expect(screen.getAllByRole("treeitem", { name: "Two" })).toHaveLength(1);
    });

    it("walks both copies with the arrows, moving focus to each", () => {
      renderShared([]);
      const [first, second] = screen.getAllByRole("treeitem", { name: "Two" });
      row(/^Even/).focus();

      for (const next of [first, row(/^Prime/), second]) {
        fireEvent.keyDown(document.activeElement ?? document.body, {
          key: "ArrowDown",
        });

        expect(document.activeElement).toBe(next);
        expect(next?.getAttribute("tabindex")).toBe("0");
      }

      expect(first?.getAttribute("tabindex")).toBe("-1");
    });

    it("ticks both copies of a pick, counting it once a branch", () => {
      renderShared(["two"]);

      expect(
        screen
          .getAllByRole("treeitem", { name: "Two" })
          .map((item) => item.getAttribute("aria-checked")),
      ).toStrictEqual(["true", "true"]);
      expect(
        screen
          .getAllByTestId("query-option-counts")
          .map((count) => count.textContent),
      ).toStrictEqual(["1/1", "1/1"]);
    });

    it("counts it once beneath a parent holding it twice", () => {
      render(
        <QueryMenuTree
          items={[{ children: shared, label: "All", value: "all" }]}
          onValueChange={vi.fn<(value: string[]) => void>()}
          value={["two"]}
          multiple
        />,
      );

      expect(screen.getByTestId("query-option-counts").textContent).toBe("1/1");
    });
  });

  describe("branches open from the start", () => {
    const items: readonly QueryMenuNode[] = [
      {
        children: [{ label: "Two", value: "two" }],
        defaultOpen: true,
        label: "Even",
        value: "even",
      },
      { defaultOpen: true, label: "Later", lazy: true, value: "later" },
    ];

    it("is open on mount, and can be closed", () => {
      render(
        <QueryMenuTree
          items={items}
          onValueChange={vi.fn<(value: string[]) => void>()}
          value={[]}
          multiple
        />,
      );

      expect(row(/^Even/).getAttribute("aria-expanded")).toBe("true");

      fireEvent.click(row(/^Even/));

      expect(row(/^Even/).getAttribute("aria-expanded")).toBe("false");
      expect(screen.queryByText("Two")).toBeNull();
    });

    it("loads a lazy one once on mount, even in strict mode", () => {
      const onExpand = vi.fn<(value: string) => void>();
      const tree = (
        <QueryMenuTree
          items={items}
          onExpand={onExpand}
          onValueChange={vi.fn<(value: string[]) => void>()}
          value={[]}
          multiple
        />
      );
      const { rerender } = render(tree, { reactStrictMode: true });
      rerender(tree);

      expect(onExpand).toHaveBeenCalledExactlyOnceWith("later");
    });
  });

  it("reads its status in place of no results", () => {
    render(
      <QueryMenuTree
        items={[]}
        onValueChange={vi.fn<(value: string[]) => void>()}
        status="Loading…"
        value={[]}
        multiple
      />,
    );

    expect(screen.getByText("Loading…")).toBeDefined();
    expect(screen.queryByText("No results")).toBeNull();
  });

  it("disables a checkable branch's box a cap rules out, still opening it", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();

    render(
      <QueryMenuTree
        items={CHECKABLE}
        limit={{ blocks: () => true, reason: "Full." }}
        onValueChange={onValueChange}
        value={["primes"]}
        multiple
      />,
    );

    const parity = within(row(/^Parity/)).getByTestId("query-option-check");

    expect(parity.dataset["disabled"]).toBe("true");
    expect(screen.getByRole("status").textContent).toBe("Full.");

    fireEvent.click(box(/^Parity/));
    fireEvent.keyDown(row(/^Parity/), { key: " " });

    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.click(row(/^Parity/));

    expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(box(/^Primes/));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
  });

  it("names its search box's placeholder as told, else Search", () => {
    const { rerender } = render(
      <QueryMenuTree
        items={ITEMS}
        onValueChange={() => {}}
        value={[]}
        multiple
      />,
    );

    expect(screen.getByRole("textbox").getAttribute("placeholder")).toBe(
      "Search…",
    );

    rerender(
      <QueryMenuTree
        items={ITEMS}
        onValueChange={() => {}}
        placeholder="Search tags…"
        value={[]}
        multiple
      />,
    );

    expect(screen.getByRole("textbox").getAttribute("placeholder")).toBe(
      "Search tags…",
    );
  });

  describe("how a menu searches and opens", () => {
    it.each([true, false])(
      "notes the branch of matches sharing a name when noteBranches is %s",
      (noteBranches) => {
        search({ noteBranches });

        expect(screen.queryByText("Body: Planet") !== null).toBe(noteBranches);
        expect(screen.queryByText("Benefic") !== null).toBe(noteBranches);
      },
    );

    it("leaves the note of a match no other shares a name with", () => {
      search({ noteBranches: true }, "planet");

      expect(screen.getByText("Planet")).toBeDefined();
    });

    it.each([true, false])(
      "picks the first match on Enter when pickOnEnter is %s",
      (pickOnEnter) => {
        const onValueChange = search({ pickOnEnter });

        fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });

        expect(onValueChange).toHaveBeenCalledTimes(pickOnEnter ? 1 : 0);
      },
    );

    it("picks nothing on Enter with no search", () => {
      const onValueChange = search({ pickOnEnter: true }, "");

      fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it.each([true, false])(
      "opens the branches leading to a pick when revealPicks is %s",
      (revealPicks) => {
        render(
          <QueryMenuTree
            items={SHARED_NAMES}
            onValueChange={() => {}}
            revealPicks={revealPicks}
            value={["benefic/venus"]}
            multiple
          />,
        );

        expect(
          screen.queryByRole("treeitem", { name: /^Venus/u }) !== null,
        ).toBe(revealPicks);
      },
    );

    it("lets a revealed branch be closed", () => {
      render(
        <QueryMenuTree
          items={SHARED_NAMES}
          onValueChange={() => {}}
          value={["body/venus"]}
          multiple
          revealPicks
        />,
      );
      fireEvent.click(row(/^Body/u));

      expect(row(/^Body/u).getAttribute("aria-expanded")).toBe("false");
    });
  });
});
