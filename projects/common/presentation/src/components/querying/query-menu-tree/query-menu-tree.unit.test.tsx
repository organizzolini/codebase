import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryMenuTree } from "./query-menu-tree";

import type { QueryMenuNode } from "./query-menu-tree.types";
import type { ReactElement } from "react";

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
  { children: [], label: "Later", value: "later" },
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
  { checkable: true, children: [], label: "Primes", value: "primes" },
];

/** A branch row's box, its first. */
function box(name: RegExp): HTMLElement {
  const [found] = within(row(name)).getAllByTestId("query-option-box");

  if (found === undefined) {
    throw new Error(`No box beside ${name.source}`);
  }

  return found;
}

/** The name of the row the search box points to, if any. */
function highlighted(): string | undefined {
  const id = screen.getByRole("combobox").getAttribute("aria-activedescendant");
  const found = id === null ? null : document.querySelector(`[id="${id}"]`);

  expect(document.querySelectorAll("[data-highlighted]")).toHaveLength(
    found === null ? 0 : 1,
  );

  return found === null
    ? undefined
    : (found.querySelector("[data-highlighted]")?.textContent ?? undefined);
}

/** Renders the checkable tree and returns its handlers. */
function renderTree(value: readonly string[]): {
  onValueChange: (value: string[]) => void;
} {
  const onValueChange = vi.fn<(value: string[]) => void>();

  render(
    <QueryMenuTree
      items={CHECKABLE}
      onValueChange={onValueChange}
      value={value}
      multiple
    />,
  );

  return { onValueChange };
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
  fireEvent.change(screen.getByRole("combobox"), { target: { value: query } });

  return onValueChange;
}

/** The search box, its keys and the row they highlight. */
function searching(
  items: readonly QueryMenuNode[] = ITEMS,
  options: Readonly<{ pickOnEnter?: boolean }> = {},
): {
  input: HTMLElement;
  onValueChange: (value: string[]) => void;
  press: (key: string) => boolean;
  type: (query: string) => void;
} {
  const onValueChange = vi.fn<(value: string[]) => void>();

  render(
    <QueryMenuTree
      {...options}
      items={items}
      onValueChange={onValueChange}
      value={[]}
      focusSearch
      multiple
    />,
  );
  const input = screen.getByRole("combobox");

  return {
    input,
    onValueChange,
    press: (key) => fireEvent.keyDown(input, { key }),
    type: (query) => {
      fireEvent.change(input, { target: { value: query } });
    },
  };
}

/** Two branches, one of them nested, and a row beside them. */
const DRILLED: readonly QueryMenuNode[] = [
  {
    children: [
      { label: "Year", note: "A whole year at once", value: "year" },
      { label: "Month", value: "month" },
    ],
    label: "Calendar",
    value: "calendar",
  },
  {
    children: [
      { label: "Dome", value: "dome" },
      {
        children: [{ label: "Oval", value: "oval" }],
        label: "Whole",
        value: "whole",
      },
    ],
    label: "Skyfield",
    value: "skyfield",
  },
  { label: "Table", value: "table" },
];

/** Each column's row names, in order. */
function columns(): string[][] {
  return [
    ...screen
      .getByRole("tree")
      .querySelectorAll<HTMLElement>("[data-slot=menu-column]"),
  ].map((column) =>
    within(column)
      .getAllByRole("treeitem")
      .map((item) => item.dataset["value"] ?? ""),
  );
}

/** Types a key on the row with the focus, and names the row it moves to. */
function focused(key: string): string | undefined {
  fireEvent.keyDown(document.activeElement ?? document.body, { key });

  const { activeElement } = document;

  return activeElement instanceof HTMLElement
    ? activeElement.dataset["value"]
    : undefined;
}

/** Renders the drilled rows in columns, and returns what a pick calls. */
function renderColumns(
  value: readonly string[],
  items = DRILLED,
): (value: string[]) => void {
  const onValueChange = vi.fn<(value: string[]) => void>();

  render(
    <QueryMenuTree
      items={items}
      multiple={false}
      onValueChange={onValueChange}
      value={value}
      columns
    />,
  );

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

      expect(document.activeElement === screen.getByRole("combobox")).toBe(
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

  it("searches names and notes across every leaf, and says when none match", () => {
    render(
      <QueryMenuTree
        items={ITEMS}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={[]}
        multiple
      />,
    );
    const search = screen.getByRole("combobox", { name: "Search" });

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
      const { onValueChange } = renderTree([]);

      fireEvent.click(box(/^Primes/));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["primes"]);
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

      fireEvent.change(screen.getByRole("combobox"), {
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

  it("marks a partial branch mixed with nothing listed beneath it", () => {
    render(
      <QueryMenuTree
        items={[
          {
            checkable: true,
            children: [],
            label: "Primes",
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
  });

  it("says a search was cut beside why its rows cannot be picked", () => {
    const many = Array.from({ length: 201 }, (_, at) => ({
      label: `Row ${String(at)}`,
      value: String(at),
    }));

    render(
      <QueryMenuTree
        items={many}
        limit={{ blocks: () => true, reason: "Full." }}
        onValueChange={vi.fn<(value: string[]) => void>()}
        value={[]}
        multiple
      />,
    );
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "row" },
    });

    expect(screen.getByRole("status").textContent).toBe(
      "Full. Showing the first 200 matches.",
    );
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

    expect(screen.getByRole("combobox").getAttribute("placeholder")).toBe(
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

    expect(screen.getByRole("combobox").getAttribute("placeholder")).toBe(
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

        fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });

        expect(onValueChange).toHaveBeenCalledTimes(pickOnEnter ? 1 : 0);
      },
    );

    it("picks nothing on Enter with no search", () => {
      const onValueChange = search({ pickOnEnter: true }, "");

      fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });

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

  describe("moving through a menu from its search box", () => {
    it("is a combobox over the tree, pointing at nothing yet", () => {
      const { input } = searching();

      expect(input.getAttribute("aria-controls")).toBe(
        screen.getByRole("tree").id,
      );
      expect(input.getAttribute("aria-expanded")).toBe("true");
      expect(input.getAttribute("aria-haspopup")).toBe("tree");
      expect(highlighted()).toBeUndefined();
    });

    it("highlights with Down and Up, keeping the focus, and stops at the ends", () => {
      const { input, press } = searching();

      press("ArrowDown");
      expect(highlighted()).toBe("Parity");

      press("ArrowDown");
      press("ArrowDown");
      press("ArrowDown");
      expect(highlighted()).toBe("Later");

      press("ArrowUp");
      expect(highlighted()).toBe("Prime");
      expect(document.activeElement).toBe(input);
      expect(row(/^Prime/).tabIndex).toBe(0);
    });

    it("starts at the last row with Up", () => {
      const { press } = searching();

      press("ArrowUp");

      expect(highlighted()).toBe("Later");
    });

    it("presses the highlighted row with Enter, and nothing without one", () => {
      const { input, onValueChange, press } = searching();

      press("Enter");
      press("ArrowDown");
      press("Enter");

      expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("true");

      press("ArrowDown");
      press("Enter");

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["even"]);
      expect(document.activeElement).toBe(input);
    });

    it("opens, enters, leaves and closes branches with Right and Left while nothing is typed", () => {
      const { press } = searching();

      // With no highlight the keys stay the caret's.
      expect(press("ArrowRight")).toBe(true);

      press("ArrowDown");

      expect(press("ArrowRight")).toBe(false);
      expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("true");

      press("ArrowRight");
      expect(highlighted()).toBe("EvenDivisible by two");

      // A leaf has nowhere to go.
      expect(press("ArrowRight")).toBe(true);

      press("ArrowLeft");
      expect(highlighted()).toBe("Parity");

      press("ArrowLeft");
      expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("false");
    });

    it("leaves Left, Right, Space and Home to the caret while typing", () => {
      const { press, type } = searching();

      type("e");
      press("ArrowDown");

      for (const key of ["ArrowLeft", "ArrowRight", " ", "Home", "End"]) {
        expect(press(key)).toBe(true);
      }
    });

    it("forgets the highlight as the search changes, or a row takes the focus", () => {
      const { press, type } = searching();

      press("ArrowDown");
      type("e");
      expect(highlighted()).toBeUndefined();

      press("ArrowDown");
      fireEvent.focus(row(/^Even/));
      expect(highlighted()).toBeUndefined();
    });

    it("highlights the first match as it is typed when Enter picks it", () => {
      const { onValueChange, press, type } = searching(ITEMS, {
        pickOnEnter: true,
      });

      type("d");
      expect(highlighted()).toBe("EvenDivisible by two");

      press("ArrowDown");
      press("Enter");

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["odd"]);
    });

    it("scrolls the highlighted row's line into view", () => {
      const scrolled = vi.fn<(options: unknown) => void>();
      Element.prototype.scrollIntoView = scrolled;
      const { press } = searching();

      press("ArrowDown");

      expect(scrolled).toHaveBeenCalledExactlyOnceWith({ block: "nearest" });

      Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    });

    it("follows a highlighted link, or enters a highlighted row's input", () => {
      const onClick = vi.fn<() => void>();
      const { onValueChange, press } = searching([
        {
          label: "Saved",
          render: (
            <a
              href="#saved"
              onClick={onClick}
            >
              Saved
            </a>
          ),
          value: "saved",
        },
        {
          input: {
            kind: "buttons",
            label: "Size",
            onValueChange: () => {},
            options: [{ label: "Small", value: "small" }],
            value: "small",
          },
          label: "Size",
          value: "size",
        },
      ]);

      press("ArrowDown");
      press("Enter");

      expect(onClick).toHaveBeenCalledExactlyOnceWith(expect.anything());
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["saved"]);

      press("ArrowDown");
      press("Enter");

      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "Small" }),
      );
    });

    it("picks a highlighted branch that has a box, with Enter", () => {
      const { onValueChange, press } = searching(CHECKABLE);

      press("ArrowDown");
      press("Enter");

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["parity"]);
      expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("false");

      press("ArrowRight");
      expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("true");

      press("ArrowLeft");
      expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("false");
    });

    it("opens a branch whose box cannot be picked, with Enter", () => {
      const onValueChange = vi.fn<(value: string[]) => void>();

      render(
        <QueryMenuTree
          items={[
            {
              checkable: true,
              children: [{ label: "Two", value: "two" }],
              label: "Capped",
              value: "b",
            },
          ]}
          limit={{ blocks: () => true, reason: "Full." }}
          onValueChange={onValueChange}
          value={[]}
          multiple
        />,
      );
      const input = screen.getByRole("combobox");

      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(row(/^Capped/).getAttribute("aria-expanded")).toBe("true");

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("picks a checkable branch found by searching, led by pickOnEnter", () => {
      const { onValueChange, press, type } = searching(CHECKABLE, {
        pickOnEnter: true,
      });

      type("primes");
      press("Enter");

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["primes"]);
    });

    it("skips disabled rows, leading past them too", () => {
      const items = [
        { disabled: true, label: "Gone", value: "gone" },
        { label: "One", value: "one" },
        { disabled: true, label: "Gone too", value: "gone-too" },
        { label: "Other one", value: "other" },
      ];
      const { press, type } = searching(items, { pickOnEnter: true });

      press("ArrowDown");
      expect(highlighted()).toBe("One");

      press("ArrowDown");
      expect(highlighted()).toBe("Other one");

      press("ArrowUp");
      press("ArrowUp");
      expect(highlighted()).toBe("One");

      type("o");
      expect(highlighted()).toBe("One");
    });

    it("opens with Right once the caret is at the end of the text", () => {
      const { input, press, type } = searching(CHECKABLE);
      const caret = (at: number): void => {
        fireEvent.select(input, {
          target: { selectionEnd: at, selectionStart: at },
        });
      };

      // Spaces alone leave the tree drawn, with text for the caret to cross.
      type("  ");
      press("ArrowDown");
      caret(0);

      expect(press("ArrowRight")).toBe(true);

      caret(2);

      expect(press("ArrowRight")).toBe(false);
      expect(row(/^Parity/).getAttribute("aria-expanded")).toBe("true");
      expect(press("ArrowLeft")).toBe(true);
    });
  });

  it("says No results in an empty tree", () => {
    render(
      <QueryMenuTree
        items={[]}
        onValueChange={() => {}}
        value={[]}
        multiple
      />,
    );

    expect(screen.getByRole("tree").textContent).toBe("No results");
  });

  it("keeps its live region mounted, and says why outside the tree", () => {
    const draw = (isFull: boolean): ReactElement => (
      <QueryMenuTree
        items={[{ label: "Prime", value: "prime" }]}
        limit={{ blocks: () => isFull, reason: "Full." }}
        onValueChange={() => {}}
        value={[]}
        multiple
      />
    );
    const { rerender } = render(draw(false));
    const region = screen.getByRole("status");

    expect(region.textContent).toBe("");

    rerender(draw(true));

    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent).toBe("Full.");
    expect(screen.getByRole("tree").textContent).toBe("Prime");
  });

  describe("a row with an action", () => {
    /** Renders a picked leaf beside an action, and returns what each calls. */
    function renderAction(disabled = false): {
      onPress: () => void;
      onValueChange: (value: string[]) => void;
    } {
      const onPress = vi.fn<() => void>();
      const onValueChange = vi.fn<(value: string[]) => void>();

      render(
        <QueryMenuTree
          items={[
            {
              checkable: "leaves",
              children: [
                { label: "Stars", value: "stars" },
                { disabled, label: "Save", onPress, value: "save" },
              ],
              defaultOpen: true,
              label: "Sky",
              value: "sky",
            },
          ]}
          onValueChange={onValueChange}
          value={["stars"]}
          multiple
        />,
      );

      return { onPress, onValueChange };
    }

    it("runs on a click or Enter, and picks nothing", () => {
      const { onPress, onValueChange } = renderAction();

      fireEvent.click(row(/^Save/));
      fireEvent.keyDown(row(/^Save/), { key: "Enter" });

      expect(onPress).toHaveBeenCalledTimes(2);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("has no box, and counts toward no branch", () => {
      renderAction();

      expect(row(/^Save/).hasAttribute("aria-checked")).toBe(false);
      expect(row(/^Sky/).getAttribute("aria-checked")).toBe("true");
      expect(screen.getByTestId("query-option-counts").textContent).toBe("1/1");
    });

    it("does nothing while disabled", () => {
      const { onPress } = renderAction(true);

      fireEvent.click(row(/^Save/));

      expect(onPress).not.toHaveBeenCalled();
    });
  });

  describe("in columns", () => {
    it("opens on the pick, beside the branch that holds it", () => {
      renderColumns(["dome"]);

      expect(columns()).toStrictEqual([
        ["calendar", "skyfield", "table"],
        ["dome", "whole"],
      ]);
      expect(row(/^Skyfield/).getAttribute("aria-expanded")).toBe("true");
      expect(row(/^Dome/).getAttribute("aria-selected")).toBe("true");
    });

    it("describes a row by the content it holds", () => {
      render(
        <QueryMenuTree
          items={[
            {
              input: { content: "About 12 a month.", kind: "content" },
              label: "How many",
              value: "many",
            },
          ]}
          onValueChange={() => {}}
          value={[]}
          columns
          multiple
        />,
      );
      const id = row(/^How many/).getAttribute("aria-describedby") ?? "";

      expect(document.querySelector(`[id="${id}"]`)?.textContent).toBe(
        "About 12 a month.",
      );
    });

    it("keeps its column open when the pick that opened it is cleared", () => {
      const tree = (value: readonly string[]): ReactElement => (
        <QueryMenuTree
          items={DRILLED}
          onValueChange={() => {}}
          value={value}
          columns
          multiple
        />
      );
      const { rerender } = render(tree(["dome", "year"]));
      const before = columns();

      rerender(
        tree(before[1]?.includes("dome") === true ? ["year"] : ["dome"]),
      );

      expect(columns()).toStrictEqual(before);
    });

    it("opens every column down to a deep pick", () => {
      renderColumns(["oval"]);

      expect(columns().slice(1)).toStrictEqual([["dome", "whole"], ["oval"]]);
    });

    it("opens the first branch that can be when the pick is in none", () => {
      const [first, ...others] = DRILLED;

      renderColumns(
        ["table"],
        first === undefined ? [] : [{ ...first, disabled: true }, ...others],
      );

      expect(columns()[1]).toStrictEqual(["dome", "whole"]);
    });

    it.each([true, false])(
      "draws a header above the first row it heads, columns or not: %s",
      (isColumns) => {
        render(
          <QueryMenuTree
            columns={isColumns}
            items={[
              {
                children: [
                  { header: "Circle", label: "Disc", value: "disc" },
                  { header: "Circle", label: "Dome", value: "dome" },
                  { header: "Rectangle", label: "Grid", value: "grid" },
                ],
                defaultOpen: true,
                header: "Maps",
                label: "Skyfield",
                value: "skyfield",
              },
            ]}
            multiple={false}
            onValueChange={() => {}}
            value={["disc"]}
          />,
        );

        const headings = screen.getAllByTestId("query-menu-heading");

        expect(
          headings.map((heading) => [
            heading.textContent,
            heading.nextElementSibling,
          ]),
        ).toStrictEqual([
          ["Maps", row(/^Skyfield/)],
          ["Circle", row(/^Disc/)],
          ["Rectangle", row(/^Grid/)],
        ]);
      },
    );

    it("draws one column where nothing opens", () => {
      renderColumns(["table"], [{ label: "Table", value: "table" }]);

      expect(columns()).toStrictEqual([["table"]]);
    });

    it("shows a pressed branch in place of the one open, and never closes it", () => {
      const onValueChange = renderColumns(["dome"]);

      fireEvent.click(row(/^Calendar/));
      fireEvent.click(row(/^Calendar/));

      expect(columns()).toStrictEqual([
        ["calendar", "skyfield", "table"],
        ["year", "month"],
      ]);
      expect(row(/^Skyfield/).getAttribute("aria-expanded")).toBe("false");
      expect(onValueChange).not.toHaveBeenCalled();

      fireEvent.click(row(/^Month/));

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["month"]);
    });

    it("tells a screen reader which branch a column belongs to", () => {
      renderColumns(["dome"]);

      const group = screen.getByRole("group", { name: "Skyfield" });

      expect(within(group).getAllByRole("treeitem")).toHaveLength(2);
      expect(row(/^Skyfield/).getAttribute("aria-owns")).toBe(group.id);
      expect(row(/^Calendar/).getAttribute("aria-owns")).toBeNull();
      expect(row(/^Dome/).getAttribute("aria-level")).toBe("2");
    });

    it("moves within a column with Up, Down, Home and End", () => {
      renderColumns(["dome"]);
      row(/^Skyfield/).focus();

      expect(focused("ArrowDown")).toBe("table");
      expect(focused("ArrowDown")).toBe("table");
      expect(focused("Home")).toBe("calendar");
      expect(focused("ArrowUp")).toBe("calendar");
      expect(focused("End")).toBe("table");
    });

    it.each(["ArrowRight", "Enter", " "])(
      "goes into the column that %j opens, and Left comes back",
      (key) => {
        renderColumns(["dome"]);

        row(/^Calendar/).focus();
        fireEvent.keyDown(row(/^Calendar/), { key });

        expect(document.activeElement).toBe(row(/^Year/));

        fireEvent.keyDown(row(/^Year/), { key: "ArrowLeft" });

        expect(document.activeElement).toBe(row(/^Calendar/));
        expect(columns()[1]).toStrictEqual(["year", "month"]);

        fireEvent.keyDown(row(/^Calendar/), { key: "ArrowLeft" });

        expect(document.activeElement).toBe(screen.getByRole("combobox"));
      },
    );

    it("picks a row with Enter, and ignores Right on it and other keys", () => {
      const onValueChange = renderColumns(["dome"]);

      fireEvent.keyDown(row(/^Dome/), { key: "a" });
      fireEvent.keyDown(row(/^Dome/), { key: "ArrowRight" });

      expect(onValueChange).not.toHaveBeenCalled();

      fireEvent.keyDown(row(/^Dome/), { key: "Enter" });

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["dome"]);
    });

    it("ticks a branch's own box with Space, without opening it", () => {
      const [calendar, ...others] = DRILLED;
      const onValueChange = renderColumns(
        ["dome"],
        calendar === undefined
          ? []
          : [{ ...calendar, checkable: true }, ...others],
      );

      row(/^Calendar/).focus();
      fireEvent.keyDown(row(/^Calendar/), { key: " " });

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["calendar"]);
      expect(document.activeElement).toBe(row(/^Calendar/));
      expect(columns()[1]).toStrictEqual(["dome", "whole"]);
    });

    it("leaves a modified arrow to the browser", () => {
      renderColumns(["dome"]);
      row(/^Calendar/).focus();

      expect(
        fireEvent.keyDown(row(/^Calendar/), { altKey: true, key: "ArrowLeft" }),
      ).toBe(true);
      expect(document.activeElement).toBe(row(/^Calendar/));
    });

    it("stays on a branch that opens nothing", () => {
      renderColumns([], ITEMS);

      row(/^Later/).focus();
      fireEvent.keyDown(row(/^Later/), { key: "Enter" });

      expect(document.activeElement).toBe(row(/^Later/));
    });

    it("goes from the search box into the open row with Down", () => {
      renderColumns(["dome"]);
      const input = screen.getByRole("combobox");

      input.focus();
      fireEvent.keyDown(input, { key: "ArrowUp" });
      fireEvent.keyDown(input, { isComposing: true, key: "ArrowDown" });

      expect(document.activeElement).toBe(input);

      fireEvent.keyDown(input, { key: "ArrowDown" });

      expect(document.activeElement).toBe(row(/^Skyfield/));
    });

    it("searches every branch in one list", () => {
      const onValueChange = renderColumns(["dome"]);
      const input = screen.getByRole("combobox");

      fireEvent.change(input, { target: { value: "year" } });

      expect(columns()).toStrictEqual([]);
      expect(screen.getAllByRole("treeitem")).toHaveLength(1);

      fireEvent.keyDown(input, { key: "ArrowDown" });
      fireEvent.keyDown(input, { key: "Enter" });

      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["year"]);
    });

    it("lets its columns shrink, so that it never scrolls sideways", () => {
      renderColumns(["dome"]);

      expect(screen.getByTestId("query-menu-columns").className).not.toContain(
        "overflow-x",
      );

      for (const column of document.querySelectorAll(
        "[data-slot=menu-column]",
      )) {
        expect(column.className).not.toContain("shrink-0");
      }
    });
  });
});
