import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QueryBar } from "../../../../query-bar";
import {
  CATALOG,
  EMPTY_QUERY,
  TREE_CATALOG,
} from "../../../../query-bar.fixtures";

import { GroupStrip } from "./group-strip";

import type { QueryBarProperties } from "../../../../query-bar";
import type {
  QueryAttribute,
  QueryCatalog,
  QueryState,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** The catalog once the Primes filters arrived. */
const LOADED: QueryCatalog = {
  ...CATALOG,
  attributes: CATALOG.attributes.map((attribute) =>
    attribute.slug === "primes"
      ? {
          ...attribute,
          discrete: { options: [{ name: "Two", slug: "two" }] },
        }
      : attribute,
  ),
};

/** A catalog whose Primes attribute nests another, both with filters. */
const NESTED: QueryCatalog = {
  ...CATALOG,
  attributes: [
    {
      discrete: { options: [{ name: "Two", slug: "two" }] },
      name: "Primes",
      slug: "primes",
      strips: ["group"],
    },
    {
      discrete: { options: [{ name: "Three", slug: "three" }] },
      name: "Mersenne",
      parents: ["primes"],
      slug: "mersenne",
      strips: ["group"],
    },
  ],
};

// 🔐 Private Functions

/** Every query the bar handed over, in order. */
const emitted: QueryState[] = [];

/** A button of the Group strip, by its name. */
function button(name: RegExp | string): HTMLElement {
  return within(screen.getByRole("group", { name: "Group" })).getByRole(
    "button",
    { name },
  );
}

/** The count drawn on a branch's own line, the first within it. */
function counts(branch: HTMLElement): null | string {
  const [own] = within(branch).getAllByTestId("query-option-counts");

  return own?.textContent ?? null;
}

/** Opens the Group strip's menu over the tree of attributes. */
async function drawTree(
  initial: QueryState = EMPTY_QUERY,
  catalog: QueryCatalog = TREE_CATALOG,
): Promise<HTMLElement> {
  render(
    <Harness
      catalog={catalog}
      initial={initial}
    />,
  );

  return openGroups();
}

/** The grouping last handed over. */
function grouping(): QueryState["grouping"] {
  return emitted.at(-1)?.grouping;
}

/** The bar over a query it keeps. */
function Harness(
  properties: Readonly<
    Partial<QueryBarProperties> & { initial?: QueryState | undefined }
  >,
): ReactNode {
  const { catalog = CATALOG, initial = EMPTY_QUERY, ...rest } = properties;
  const [value, setValue] = useState<QueryState>(initial);

  return (
    <QueryBar
      {...rest}
      catalog={catalog}
      onChange={(next) => {
        emitted.push(next);
        setValue(next);
      }}
      value={value}
    />
  );
}

/** The values listed beneath Square, under each of its parents. */
function listed(tree: HTMLElement): (string | undefined)[][] {
  return [/^Size/, /^Shape/].map((parent) =>
    within(row(row(tree, parent), /^Square/))
      .queryAllByRole("treeitem")
      .map((item) => item.dataset["value"]),
  );
}

/** Opens branches in turn, each inside the one before. */
function openBranches(
  tree: HTMLElement,
  ...names: readonly RegExp[]
): HTMLElement {
  let scope = tree;

  for (const name of names) {
    scope = row(scope, name);
    fireEvent.click(scope);
  }

  return scope;
}

/** Opens the Group strip's menu. */
async function openGroups(): Promise<HTMLElement> {
  fireEvent.click(button("Group"));

  return screen.findByRole("tree");
}

/** Presses the lone level facet, opening or closing its menu. */
function pressFacet(): void {
  fireEvent.click(button("Primes"));
}

/** A row of a tree, by the start of its name. */
function row(tree: HTMLElement, name: RegExp): HTMLElement {
  return within(tree).getByRole("treeitem", { name });
}

/** Ticks the box of a branch row. */
function tick(tree: HTMLElement, name: RegExp): void {
  const [box] = within(row(tree, name)).getAllByTestId("query-option-box");

  if (box === undefined) {
    throw new Error(`No box beside ${name.source}`);
  }

  fireEvent.click(box);
}

/** The tree with these options for Square, which sits under two parents. */
function withSquare(
  discrete: NonNullable<QueryAttribute["discrete"]>,
): QueryCatalog {
  return {
    ...TREE_CATALOG,
    attributes: TREE_CATALOG.attributes.map((attribute) =>
      attribute.slug === "square" ? { ...attribute, discrete } : attribute,
    ),
  };
}

describe("group strip", () => {
  beforeEach(() => {
    emitted.length = 0;
  });

  it("offers each group with a box, over its filters", async () => {
    render(<Harness />);
    const tree = await openGroups();

    expect(row(tree, /^Parity/).getAttribute("aria-checked")).toBe("false");

    fireEvent.click(row(tree, /^Parity/));

    expect(row(tree, /^Even/)).toBeDefined();
    expect(emitted).toStrictEqual([]);
  });

  it("loads a group's filters when it first opens", async () => {
    const onLoadOptions = vi.fn<(group: string) => void>();

    render(<Harness onLoadOptions={onLoadOptions} />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Parity/));
    tick(tree, /^Primes/);

    expect(onLoadOptions).not.toHaveBeenCalled();

    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Primes/));

    expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("asks again when the filters came and went", async () => {
    const onLoadOptions = vi.fn<(group: string) => void>();
    const { rerender } = render(<Harness onLoadOptions={onLoadOptions} />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Primes/));
    rerender(
      <Harness
        catalog={LOADED}
        onLoadOptions={onLoadOptions}
      />,
    );
    rerender(<Harness onLoadOptions={onLoadOptions} />);
    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Primes/));

    expect(onLoadOptions).toHaveBeenCalledTimes(2);
  });

  it("does not fail when no one loads filters", async () => {
    render(<Harness />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Primes/));

    expect(row(tree, /^Primes/)).toBeDefined();
  });

  it("adds a level with all its headings, then removes it", async () => {
    render(<Harness />);
    const tree = await openGroups();

    tick(tree, /^Parity/);

    expect(grouping()).toStrictEqual({ levels: ["parity"] });

    tick(tree, /^Parity/);

    expect(grouping()).toBeUndefined();
  });

  it("adds a level narrowed to a filter, narrows and widens it", async () => {
    render(<Harness />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Parity/));
    fireEvent.click(row(tree, /^Even/));

    expect(grouping()).toStrictEqual({
      filters: ["parity/even"],
      levels: ["parity"],
    });
    expect(row(tree, /^Parity/).getAttribute("aria-checked")).toBe("mixed");

    fireEvent.click(row(tree, /^Odd/));

    expect(grouping()?.filters).toStrictEqual(["parity/even", "parity/odd"]);

    tick(tree, /^Parity/);

    expect(grouping()).toStrictEqual({ levels: ["parity"] });
  });

  it("widens a level whose last filter is cleared, and narrows an unrestricted one", async () => {
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: ["parity"] } }}
      />,
    );
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Parity/));
    fireEvent.click(row(tree, /^Even/));

    expect(grouping()?.filters).toStrictEqual(["parity/even"]);

    fireEvent.click(row(tree, /^Even/));

    expect(grouping()).toStrictEqual({ levels: ["parity"] });
  });

  it("labels a narrowed level with its filters, in full in the title", () => {
    render(
      <Harness
        initial={{
          ...EMPTY_QUERY,
          grouping: {
            filters: ["parity/even", "parity/odd"],
            levels: ["parity"],
          },
        }}
      />,
    );
    const facet = button("Parity: Even, Odd");

    expect(facet.getAttribute("title")).toBe("Parity: Even, Odd");
    expect(facet.firstElementChild?.className).toContain("truncate");

    cleanup();
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: ["parity"] } }}
      />,
    );

    expect(button("Parity")).toBeDefined();
  });

  it("opens one group's filters from its facet, keeping the menu open", async () => {
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: ["parity"] } }}
      />,
    );
    fireEvent.click(button("Parity"));
    const tree = await screen.findByRole("tree");

    expect(
      within(tree)
        .getAllByRole("treeitem")
        .map((item) => item.textContent),
    ).toStrictEqual(["Even", "Odd"]);

    fireEvent.click(row(tree, /^Even/));
    fireEvent.click(row(tree, /^Odd/));

    expect(grouping()?.filters).toStrictEqual(["parity/even", "parity/odd"]);
    expect(screen.getByRole("tree")).toBe(tree);
  });

  it("loads a facet's filters when it opens", async () => {
    const onLoadOptions = vi.fn<(group: string) => void>();

    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: ["primes"] } }}
        onLoadOptions={onLoadOptions}
      />,
    );

    expect(onLoadOptions).not.toHaveBeenCalled();

    fireEvent.click(button("Primes"));
    await screen.findByRole("tree");

    expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("asks once for the filters a link names, and then names them", () => {
    const onLoadOptions = vi.fn<(group: string) => void>();
    const initial = {
      ...EMPTY_QUERY,
      grouping: {
        filters: ["primes/two", "unknown/one"],
        levels: ["primes", "unknown"],
      },
    };
    const { rerender } = render(
      <Harness
        initial={initial}
        onLoadOptions={onLoadOptions}
      />,
    );
    rerender(
      <Harness
        initial={initial}
        onLoadOptions={onLoadOptions}
      />,
    );

    expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("primes");
    expect(button("Primes: two")).toBeDefined();

    rerender(
      <Harness
        catalog={LOADED}
        initial={initial}
        onLoadOptions={onLoadOptions}
      />,
    );

    expect(button("Primes: Two")).toBeDefined();
  });

  it("drops the filters of a removed level", async () => {
    render(
      <Harness
        initial={{
          ...EMPTY_QUERY,
          grouping: {
            filters: ["parity/even"],
            levels: ["parity", "primes"],
          },
        }}
      />,
    );
    fireEvent.click(button("Parity: Even options"));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(grouping()).toStrictEqual({ levels: ["primes"] });
  });

  it.each(["Collapse all", "Expand all"])(
    "gives a level's facet %s for its level",
    async (option) => {
      const onCollapseAll = vi.fn<(level: number) => void>();
      const onExpandAll = vi.fn<(level: number) => void>();

      render(
        <Harness
          initial={{
            ...EMPTY_QUERY,
            grouping: { levels: ["parity", "primes"] },
          }}
          onCollapseAll={onCollapseAll}
          onExpandAll={onExpandAll}
        />,
      );
      fireEvent.click(button("Primes options"));
      fireEvent.click(await screen.findByRole("menuitem", { name: option }));

      expect(
        option === "Expand all" ? onExpandAll : onCollapseAll,
      ).toHaveBeenCalledExactlyOnceWith(1);
    },
  );

  it("offers neither without a handler", async () => {
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: ["parity"] } }}
      />,
    );
    fireEvent.click(button("Parity options"));
    await screen.findByRole("menu");

    expect(screen.queryByRole("menuitem", { name: "Expand all" })).toBeNull();
    expect(screen.queryByRole("menuitem", { name: "Collapse all" })).toBeNull();
  });

  it("shows a narrowed group mixed before its filters load", async () => {
    render(
      <Harness
        initial={{
          ...EMPTY_QUERY,
          grouping: { filters: ["primes/two"], levels: ["primes"] },
        }}
      />,
    );
    const tree = await openGroups();

    expect(row(tree, /^Primes/).getAttribute("aria-checked")).toBe("mixed");
  });

  it("says a level's filters are loading, not that there are none", async () => {
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: ["primes"] } }}
      />,
    );
    fireEvent.click(button("Primes"));

    await expect(screen.findByText("Loading…")).resolves.toBeDefined();
    expect(screen.queryByText("No results")).toBeNull();
  });

  it("says a failed load could not load, and asks once more on reopening", async () => {
    const load = vi.fn<(group: string) => void>();
    const initial = { ...EMPTY_QUERY, grouping: { levels: ["primes"] } };
    const draw = (failedAttributes: string[]): ReactNode => (
      <Harness
        failedAttributes={failedAttributes}
        initial={initial}
        onLoadOptions={load}
      />
    );
    const { rerender } = render(draw([]));

    pressFacet();
    rerender(draw(["primes"]));

    await expect(screen.findByText("Could not load")).resolves.toBeDefined();
    expect(screen.queryByText("No results")).toBeNull();
    expect(load).toHaveBeenCalledTimes(1);

    pressFacet();
    pressFacet();

    expect(load).toHaveBeenCalledTimes(2);

    // Still listed, so the second ask is in flight: a third opening waits.
    pressFacet();
    pressFacet();

    expect(load).toHaveBeenCalledTimes(2);

    rerender(draw([]));

    await expect(screen.findByText("Loading…")).resolves.toBeDefined();

    rerender(draw(["primes"]));
    pressFacet();
    pressFacet();

    expect(load).toHaveBeenCalledTimes(3);
  });

  it("says so under an expanded group, and asks again on expanding it", async () => {
    const load = vi.fn<(group: string) => void>();
    const draw = (failedAttributes: string[]): ReactNode => (
      <Harness
        failedAttributes={failedAttributes}
        onLoadOptions={load}
      />
    );
    const { rerender } = render(draw([]));
    const tree = await openGroups();
    const press = (): void => {
      fireEvent.click(row(tree, /^Primes/));
    };

    press();

    expect(within(tree).getByText("Loading…")).toBeDefined();

    rerender(draw(["primes"]));

    expect(within(tree).getByText("Could not load")).toBeDefined();

    press();

    expect(within(tree).queryByText("Could not load")).toBeNull();

    press();

    expect(load).toHaveBeenCalledTimes(2);
  });

  it("never retries a failed group a link names by itself", () => {
    const load = vi.fn<(group: string) => void>();
    const draw = (failedAttributes: string[]): ReactNode => (
      <Harness
        failedAttributes={failedAttributes}
        initial={{
          ...EMPTY_QUERY,
          grouping: { filters: ["primes/two"], levels: ["primes"] },
        }}
        onLoadOptions={load}
      />
    );
    const { rerender } = render(draw([]));

    rerender(draw(["primes"]));
    rerender(draw(["primes"]));
    rerender(draw(["primes"]));

    expect(load).toHaveBeenCalledTimes(1);

    // The caller asked again on its own, so that request is in flight.
    rerender(draw([]));
    rerender(draw([]));

    expect(load).toHaveBeenCalledTimes(1);
  });

  describe("a category's ellipsis over a narrowed level", () => {
    const catalog: QueryCatalog = {
      ...CATALOG,
      attributes: [
        {
          category: "Kinds",
          discrete: {
            options: [
              { name: "Even", slug: "even" },
              { name: "Odd", slug: "odd" },
            ],
          },
          name: "Parity",
          slug: "parity",
          strips: ["group"],
        },
        {
          category: "Kinds",
          discrete: { options: [{ name: "Two", slug: "two" }] },
          name: "Primes",
          slug: "primes",
          strips: ["group"],
        },
      ],
    };

    /** Takes an item of the category's ellipsis. */
    const take = async (
      item: string,
      grouped: NonNullable<QueryState["grouping"]>,
    ): Promise<void> => {
      render(
        <Harness
          catalog={catalog}
          initial={{ ...EMPTY_QUERY, grouping: grouped }}
        />,
      );
      const tree = await openGroups();

      fireEvent.click(
        within(tree).getByRole("button", { name: "Kinds options" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitemcheckbox", { name: item }),
      );
    };
    const narrowed = { filters: ["parity/even"], levels: ["parity"] };

    it("adds the other levels, keeping its filters", async () => {
      await take("Group by children", narrowed);

      expect(grouping()).toStrictEqual({
        filters: ["parity/even"],
        levels: ["parity", "primes"],
      });
    });

    it("keeps its filter among all the descendants taken", async () => {
      await take("Group by descendants", narrowed);

      expect(grouping()).toStrictEqual({
        filters: ["parity/even", "parity/odd", "primes/two"],
        levels: ["parity", "primes"],
      });
    });

    it("drops it, filters and all, when every level is cleared", async () => {
      await take("Group by children", {
        filters: ["parity/even"],
        levels: ["parity", "primes"],
      });

      expect(emitted.at(-1)).not.toHaveProperty("grouping");
    });
  });

  describe("attributes beneath attributes", () => {
    it("nests them in an ancestor that is a folder", async () => {
      const tree = await drawTree();
      const folder = row(tree, /^Size/);

      expect(folder.getAttribute("aria-checked")).toBeNull();
      expect(
        within(tree).queryByRole("treeitem", { name: /^Parity/ }),
      ).toBeNull();

      fireEvent.click(folder);

      expect(emitted).toStrictEqual([]);
      expect(row(folder, /^Parity/).getAttribute("aria-checked")).toBe("false");
    });

    it("draws a box and a branch, its attribute in place of its option", async () => {
      const tree = await drawTree();
      const parity = openBranches(tree, /^Size/, /^Parity/);

      expect(
        within(parity)
          .getAllByRole("treeitem")
          .map((item) => item.dataset["value"]),
      ).toStrictEqual(["parity/odd", "even", "parity/zero"]);

      tick(tree, /^Parity/);

      expect(grouping()).toStrictEqual({ levels: ["parity"] });
      expect(row(openBranches(parity, /^Even/), /^Four/)).toBeDefined();
    });

    it("counts a grouped attribute beneath each above it", async () => {
      const tree = await drawTree({
        ...EMPTY_QUERY,
        grouping: { levels: ["even"] },
      });
      const size = openBranches(tree, /^Size/);

      expect(counts(size)).toBe("1/7");
      expect(counts(row(size, /^Parity/))).toBe("1/5");
      expect(row(size, /^Parity/).getAttribute("aria-checked")).toBe("mixed");
    });

    it("keeps the option in the level's own menu", async () => {
      render(
        <Harness
          catalog={TREE_CATALOG}
          initial={{ ...EMPTY_QUERY, grouping: { levels: ["parity"] } }}
        />,
      );
      fireEvent.click(button("Parity"));
      fireEvent.click(row(await screen.findByRole("tree"), /^Even/));

      expect(grouping()).toStrictEqual({
        filters: ["parity/even"],
        levels: ["parity"],
      });
    });

    it("marks a narrowed one beneath others, and what holds it", async () => {
      const tree = await drawTree({
        ...EMPTY_QUERY,
        grouping: { filters: ["even/four"], levels: ["even"] },
      });
      const parity = openBranches(tree, /^Size/);

      expect(row(parity, /^Parity/).getAttribute("aria-checked")).toBe("mixed");

      const even = row(openBranches(parity, /^Parity/), /^Even/);

      expect(even.getAttribute("aria-checked")).toBe("mixed");
    });

    it("takes them with a branch's ellipsis menu", async () => {
      const tree = await drawTree();

      fireEvent.click(
        within(tree).getByRole("button", { name: "Size options" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitemcheckbox", {
          name: "Group by children",
        }),
      );

      expect(grouping()).toStrictEqual({
        levels: ["parity", "square"],
      });
    });

    it("lists one under each parent, picked once for both", async () => {
      const tree = await drawTree();
      const size = openBranches(tree, /^Size/);
      const shape = openBranches(tree, /^Shape/);

      fireEvent.click(
        within(row(size, /^Square/)).getByTestId("query-option-box"),
      );

      expect(grouping()).toStrictEqual({ levels: ["square"] });
      expect(row(shape, /^Square/).getAttribute("aria-checked")).toBe("true");
    });

    it.each([
      { category: undefined, shape: "plain" },
      { category: "Kinds", shape: "categorized" },
    ])("lists $shape options under every parent", async ({ category }) => {
      const tree = await drawTree(
        EMPTY_QUERY,
        withSquare({
          options: [
            { category, name: "Two", slug: "two" },
            { category, name: "Four", slug: "four" },
          ],
        }),
      );

      openBranches(tree, /^Size/, /^Square/);
      openBranches(tree, /^Shape/, /^Square/);

      const values = [
        ...(category === undefined ? [] : ["category:square/Kinds"]),
        "square/two",
        "square/four",
      ];

      expect(listed(tree)).toStrictEqual([values, values]);
    });

    it("lists options under every parent once they load", async () => {
      const draw = (catalog: QueryCatalog): ReactNode => (
        <Harness catalog={catalog} />
      );
      const { rerender } = render(draw(withSquare({})));
      const tree = await openGroups();

      openBranches(tree, /^Size/, /^Square/);
      openBranches(tree, /^Shape/, /^Square/);
      rerender(draw(withSquare({ options: [{ name: "Two", slug: "two" }] })));

      expect(listed(tree)).toStrictEqual([["square/two"], ["square/two"]]);
    });

    it("disables all beneath, unless reached through an enabled parent", async () => {
      const tree = await drawTree(EMPTY_QUERY, {
        ...TREE_CATALOG,
        attributes: TREE_CATALOG.attributes.map((attribute) =>
          attribute.slug === "size"
            ? { ...attribute, disabled: true }
            : attribute,
        ),
      });
      const size = openBranches(tree, /^Size/);

      expect(size.getAttribute("aria-disabled")).toBe("true");
      expect(
        within(tree).queryByRole("treeitem", { name: /^Parity/ }),
      ).toBeNull();

      const square = row(openBranches(tree, /^Shape/), /^Square/);

      expect(square.getAttribute("aria-disabled")).toBeNull();
    });

    it("hides none that name each other, or an unknown one", async () => {
      const tree = await drawTree();
      const length = openBranches(tree, /^Length/);

      expect(row(length, /^Prime/)).toBeDefined();
    });

    it("lists every attribute at the top without parents", async () => {
      const tree = await drawTree(EMPTY_QUERY, {
        ...TREE_CATALOG,
        attributes: TREE_CATALOG.attributes.map(
          ({ parents: _parents, ...attribute }) => attribute,
        ),
      });

      expect(
        within(tree)
          .getAllByRole("treeitem")
          .map((item) => item.dataset["value"]),
      ).toStrictEqual(["parity", "even", "square", "prime", "length"]);
    });

    it("loads a nested one's options as it opens", async () => {
      const load = vi.fn<(group: string) => void>();
      const catalog: QueryCatalog = {
        ...TREE_CATALOG,
        attributes: TREE_CATALOG.attributes.map((attribute) =>
          attribute.slug === "square"
            ? { ...attribute, discrete: {} }
            : attribute,
        ),
      };

      render(
        <Harness
          catalog={catalog}
          onLoadOptions={load}
        />,
      );
      openBranches(await openGroups(), /^Shape/, /^Square/);

      expect(load).toHaveBeenCalledExactlyOnceWith("square");
    });

    it("caps filters picked beneath others", async () => {
      const tree = await drawTree(EMPTY_QUERY, {
        ...TREE_CATALOG,
        limits: { groupingFilters: 0 },
      });
      const even = openBranches(tree, /^Size/, /^Parity/, /^Even/);

      expect(row(even, /^Four/).getAttribute("aria-disabled")).toBe("true");
    });
  });

  it("stops at the most levels a grouping takes, saying why", async () => {
    const tree = await drawTree(
      { ...EMPTY_QUERY, grouping: { levels: ["parity"] } },
      { ...TREE_CATALOG, limits: { groupingFilters: 64, groupingLevels: 1 } },
    );
    const size = openBranches(tree, /^Size/);
    emitted.length = 0;
    tick(size, /^Square/);

    expect(emitted).toStrictEqual([]);
    expect(screen.getByRole("status").textContent).toBe(
      "Most this grouping takes: levels 1, filters 64.",
    );
  });

  it("says its hint on the opener", () => {
    render(
      <GroupStrip
        catalog={CATALOG}
        hint="Colors events by the first group"
        onChange={vi.fn<(next: QueryState) => void>()}
        value={EMPTY_QUERY}
      />,
    );

    expect(button("Group").title).toBe("Colors events by the first group");
  });

  it("offers a group's nested groups beside its filters", async () => {
    render(<Harness catalog={NESTED} />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Primes/));
    tick(tree, /^Mersenne/);

    expect(grouping()).toStrictEqual({ levels: ["mersenne"] });
    expect(button("Mersenne")).toBeDefined();

    fireEvent.click(row(tree, /^Two/));

    expect(grouping()).toStrictEqual({
      filters: ["primes/two"],
      levels: ["mersenne", "primes"],
    });
  });

  it("marks a nested group its filter narrows", async () => {
    render(<Harness catalog={NESTED} />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Mersenne/));
    fireEvent.click(row(tree, /^Three/));

    expect(grouping()).toStrictEqual({
      filters: ["mersenne/three"],
      levels: ["mersenne"],
    });
    expect(row(tree, /^Mersenne/).getAttribute("aria-checked")).toBe("mixed");
  });

  it("loads a nested group's options", async () => {
    const onLoadOptions = vi.fn<(group: string) => void>();

    render(
      <Harness
        catalog={{
          ...NESTED,
          attributes: NESTED.attributes.map((attribute) =>
            attribute.slug === "mersenne"
              ? { ...attribute, discrete: {} }
              : attribute,
          ),
        }}
        onLoadOptions={onLoadOptions}
      />,
    );
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Mersenne/));

    expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("mersenne");
  });

  it.each([
    ["Loading…", []],
    ["Could not load", ["shapes"]],
  ])("says %s of a lazy group above nested ones", async (status, failed) => {
    const shapes: QueryAttribute = {
      discrete: {},
      name: "Shapes",
      slug: "shapes",
      strips: ["group"],
    };

    render(
      <Harness
        catalog={{
          ...CATALOG,
          attributes: [
            shapes,
            { ...shapes, name: "Primes", parents: ["shapes"], slug: "primes" },
          ],
        }}
        failedAttributes={failed}
      />,
    );

    fireEvent.click(row(await openGroups(), /^Shapes/));

    expect(screen.getByText(status)).toBeDefined();
  });

  describe("what can collapse", () => {
    it.each([true, false])(
      "offers Collapse all and Expand all only when a level can: %s",
      async (can) => {
        render(
          <GroupStrip
            canCollapse={() => can}
            canExpand={() => can}
            catalog={CATALOG}
            onChange={() => {}}
            onCollapseAll={() => {}}
            onExpandAll={() => {}}
            value={{ ...EMPTY_QUERY, grouping: { levels: ["parity"] } }}
          />,
        );
        fireEvent.click(button("Parity options"));
        await screen.findByRole("menuitem", { name: "Fold" });

        expect(
          screen.queryByRole("menuitem", { name: "Collapse all" }) !== null,
        ).toBe(can);
        expect(
          screen.queryByRole("menuitem", { name: "Expand all" }) !== null,
        ).toBe(can);
      },
    );
  });

  describe("levels the catalog stands in and names", () => {
    const STANDING: QueryCatalog = {
      ...LOADED,
      defaultGroup: [["parity"], ["primes"]],
    };

    it("draws the default levels as one while none are set, any pick replacing them", async () => {
      const onExpandAll = vi.fn<(level: number) => void>();

      render(
        <GroupStrip
          catalog={STANDING}
          onChange={(next) => {
            emitted.push(next);
          }}
          onExpandAll={onExpandAll}
          value={EMPTY_QUERY}
        />,
      );
      emitted.length = 0;

      fireEvent.click(button("Parity, Primes options"));
      fireEvent.click(
        await screen.findByRole("menuitem", { name: "Expand all" }),
      );

      expect(onExpandAll.mock.calls).toStrictEqual([[0], [1]]);

      fireEvent.click(button("Parity, Primes"));
      const tree = await screen.findByRole("tree");

      fireEvent.click(row(tree, /^Primes/));
      fireEvent.click(row(tree, /^Two/));

      expect(grouping()).toStrictEqual({
        filters: ["primes/two"],
        levels: ["primes"],
      });
    });

    it("names a level as the catalog describes it", () => {
      const describeLevel = vi.fn<NonNullable<QueryCatalog["describeLevel"]>>(
        (entries) => ({
          name: entries.join(" "),
          title: `Path ${entries.join(" ")}`,
        }),
      );

      render(
        <GroupStrip
          catalog={{ ...LOADED, describeLevel }}
          onChange={() => {}}
          value={{
            ...EMPTY_QUERY,
            grouping: { filters: ["primes/two"], levels: ["parity", "primes"] },
          }}
        />,
      );

      expect(button("Path parity").textContent).toBe("parity");
      expect(button("Path primes/two").textContent).toBe("primes/two");
    });
  });
});
