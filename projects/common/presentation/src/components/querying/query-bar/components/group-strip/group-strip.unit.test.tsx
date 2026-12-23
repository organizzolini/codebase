import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QueryBar } from "../../query-bar";
import { CATALOG, EMPTY_QUERY } from "../../query-bar.fixtures";

import { GroupStrip } from "./group-strip";

import type { QueryBarProperties } from "../../query-bar";
import type { QueryCatalog, QueryState } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** The catalog once the Primes filters arrived. */
const LOADED: QueryCatalog = {
  ...CATALOG,
  groups: CATALOG.groups.map((group) =>
    group.slug === "primes"
      ? { ...group, filters: [{ name: "Two", slug: "two" }] }
      : group,
  ),
};

/** A catalog whose Primes group nests another, both with filters. */
const NESTED: QueryCatalog = {
  ...CATALOG,
  groups: [
    {
      children: [
        {
          filters: [{ name: "Three", slug: "three" }],
          name: "Mersenne",
          slug: "mersenne",
        },
      ],
      filters: [{ name: "Two", slug: "two" }],
      name: "Primes",
      slug: "primes",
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

/** A folder over a group with no filters. */
const FOLDERS: QueryCatalog = {
  ...CATALOG,
  groups: [
    {
      children: [{ filters: [], name: "Year", slug: "year" }],
      filters: [],
      folder: true,
      name: "Date",
      placeholder: "Search dates…",
      slug: "date",
    },
  ],
};

/** A catalog with more groups to switch to, some nested. */
const MORE_GROUPS: QueryCatalog = {
  ...CATALOG,
  groups: [
    ...LOADED.groups,
    {
      children: [{ filters: [], name: "Year", slug: "year" }],
      filters: [],
      folder: true,
      name: "Date",
      slug: "date",
    },
    { filters: [], name: "Sign", slug: "sign" },
  ],
};

/** The strip alone over a query it keeps, its facets able to switch groups. */
function Switching(
  properties: Readonly<{
    catalog?: QueryCatalog;
    initial: QueryState;
    onLoadFilters?: (group: string) => void;
  }>,
): ReactNode {
  const { catalog = MORE_GROUPS, initial, onLoadFilters } = properties;
  const [value, setValue] = useState<QueryState>(initial);

  return (
    <GroupStrip
      catalog={catalog}
      onChange={(next) => {
        emitted.push(next);
        setValue(next);
      }}
      onLoadFilters={onLoadFilters}
      value={value}
      switchLevels
    />
  );
}

/** Two levels, the first narrowed, to show what a switch keeps. */
const GROUPED: QueryState = {
  ...EMPTY_QUERY,
  grouping: {
    filters: ["parity/even", "primes/two"],
    levels: ["parity", "primes"],
  },
};

/** Opens a level's menu, then its branch of other groups. */
async function openSwitch(name: RegExp): Promise<HTMLElement> {
  fireEvent.click(button(name));
  const tree = await screen.findByRole("tree");

  fireEvent.click(row(tree, /^Switch group/));

  return tree;
}

/** The rows of a tree, by what each says. */
function rows(tree: HTMLElement): (null | string)[] {
  return within(tree)
    .getAllByRole("treeitem")
    .map(
      (item) =>
        within(item).getAllByTestId("query-option-line")[0]?.textContent ??
        null,
    );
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
    const onLoadFilters = vi.fn<(group: string) => void>();

    render(<Harness onLoadFilters={onLoadFilters} />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Parity/));
    tick(tree, /^Primes/);

    expect(onLoadFilters).not.toHaveBeenCalled();

    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Primes/));

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("asks again when the filters came and went", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();
    const { rerender } = render(<Harness onLoadFilters={onLoadFilters} />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Primes/));
    rerender(
      <Harness
        catalog={LOADED}
        onLoadFilters={onLoadFilters}
      />,
    );
    rerender(<Harness onLoadFilters={onLoadFilters} />);
    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Primes/));

    expect(onLoadFilters).toHaveBeenCalledTimes(2);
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
    const onLoadFilters = vi.fn<(group: string) => void>();

    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: ["primes"] } }}
        onLoadFilters={onLoadFilters}
      />,
    );

    expect(onLoadFilters).not.toHaveBeenCalled();

    fireEvent.click(button("Primes"));
    await screen.findByRole("tree");

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("asks once for the filters a link names, and then names them", () => {
    const onLoadFilters = vi.fn<(group: string) => void>();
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
        onLoadFilters={onLoadFilters}
      />,
    );
    rerender(
      <Harness
        initial={initial}
        onLoadFilters={onLoadFilters}
      />,
    );

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("primes");
    expect(button("Primes: two")).toBeDefined();

    rerender(
      <Harness
        catalog={LOADED}
        initial={initial}
        onLoadFilters={onLoadFilters}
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
    const draw = (failedGroups: string[]): ReactNode => (
      <Harness
        failedGroups={failedGroups}
        initial={initial}
        onLoadFilters={load}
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
    const draw = (failedGroups: string[]): ReactNode => (
      <Harness
        failedGroups={failedGroups}
        onLoadFilters={load}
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
    const draw = (failedGroups: string[]): ReactNode => (
      <Harness
        failedGroups={failedGroups}
        initial={{
          ...EMPTY_QUERY,
          grouping: { filters: ["primes/two"], levels: ["primes"] },
        }}
        onLoadFilters={load}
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
      groups: [
        {
          category: "Kinds",
          filters: [
            { name: "Even", slug: "even" },
            { name: "Odd", slug: "odd" },
          ],
          name: "Parity",
          slug: "parity",
        },
        {
          category: "Kinds",
          filters: [{ name: "Two", slug: "two" }],
          name: "Primes",
          slug: "primes",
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

  it("loads a nested group's filters", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();

    render(
      <Harness
        catalog={{
          ...CATALOG,
          groups: [
            {
              children: [{ name: "Mersenne", slug: "mersenne" }],
              filters: [],
              name: "Primes",
              slug: "primes",
            },
          ],
        }}
        onLoadFilters={onLoadFilters}
      />,
    );
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Mersenne/));

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("mersenne");
  });

  describe("folders, leaves and what can collapse", () => {
    it("draws a folder without a box over a group without filters as a leaf", async () => {
      render(
        <GroupStrip
          catalog={FOLDERS}
          onChange={() => {}}
          value={EMPTY_QUERY}
        />,
      );
      fireEvent.click(button("Group"));
      const date = await screen.findByRole("treeitem", { name: /^Date/u });

      expect(within(date).queryByTestId("query-option-box")).toBeNull();

      fireEvent.click(date);
      const year = screen.getByRole("treeitem", { name: /^Year/u });

      expect(year.getAttribute("aria-expanded")).toBeNull();
    });

    it("words the search of a level's filters as its group says", async () => {
      render(
        <GroupStrip
          catalog={FOLDERS}
          menus={{ placeholder: "Group by..." }}
          onChange={() => {}}
          value={{ ...EMPTY_QUERY, grouping: { levels: ["date"] } }}
        />,
      );
      fireEvent.click(button("Date"));

      await expect(
        screen.findByPlaceholderText("Search dates…"),
      ).resolves.toBeDefined();
    });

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

  describe("switching a level's group", () => {
    it("offers, beneath the filters, only the groups no level holds", async () => {
      render(<Switching initial={GROUPED} />);
      const tree = await openSwitch(/^Parity: Even$/);

      expect(rows(tree)).toStrictEqual([
        "Even",
        "Odd",
        "Switch group",
        "Date",
        "Sign",
      ]);

      // A folder has no box of its own, only what it holds.
      fireEvent.click(row(tree, /^Date/));

      expect(row(tree, /^Date/).hasAttribute("aria-checked")).toBe(false);
      expect(row(tree, /^Year/).getAttribute("aria-checked")).toBe("false");
    });

    it("keeps the level's place and drops its filters alone, closing", async () => {
      render(<Switching initial={GROUPED} />);
      const tree = await openSwitch(/^Parity: Even$/);

      fireEvent.click(row(tree, /^Sign/));

      expect(grouping()).toStrictEqual({
        filters: ["primes/two"],
        levels: ["sign", "primes"],
      });
      expect(screen.queryByRole("tree")).toBeNull();
      expect(button("Sign")).toBeDefined();
    });

    it("switches by the box of a group over others, else by its row", async () => {
      const catalog: QueryCatalog = {
        ...CATALOG,
        groups: [...CATALOG.groups.slice(0, 1), ...NESTED.groups],
      };

      render(
        <Switching
          catalog={catalog}
          initial={{ ...EMPTY_QUERY, grouping: { levels: ["parity"] } }}
        />,
      );
      const tree = await openSwitch(/^Parity$/);

      tick(tree, /^Primes/);

      expect(grouping()).toStrictEqual({ levels: ["primes"] });

      // Its one nested group taken, the parent is a row like any other.
      cleanup();
      render(
        <Switching
          catalog={catalog}
          initial={{ ...EMPTY_QUERY, grouping: { levels: ["mersenne"] } }}
        />,
      );
      fireEvent.click(row(await openSwitch(/^Mersenne$/), /^Primes/));

      expect(grouping()).toStrictEqual({ levels: ["primes"] });
    });

    it("still narrows the level, the menu staying open", async () => {
      render(<Switching initial={GROUPED} />);
      const tree = await openSwitch(/^Parity: Even$/);

      fireEvent.click(row(tree, /^Odd/));

      expect(grouping()?.filters).toContain("parity/odd");
      expect(screen.getByRole("tree")).toBe(tree);
    });

    it("says filters are on their way above the other groups", async () => {
      render(
        <Switching
          catalog={CATALOG}
          initial={{ ...EMPTY_QUERY, grouping: { levels: ["primes"] } }}
        />,
      );
      fireEvent.click(button("Primes"));
      const tree = await screen.findByRole("tree");

      expect(rows(tree)).toStrictEqual(["Loading…", "Switch group"]);
      expect(row(tree, /^Loading/).getAttribute("aria-disabled")).toBe("true");
    });

    it("offers no switch once every group is a level", async () => {
      render(
        <Switching
          catalog={CATALOG}
          initial={{
            ...EMPTY_QUERY,
            grouping: { levels: ["parity", "primes"] },
          }}
        />,
      );
      fireEvent.click(button("Parity"));
      const tree = await screen.findByRole("tree");

      expect(rows(tree)).toStrictEqual(["Even", "Odd"]);
    });
  });
});
