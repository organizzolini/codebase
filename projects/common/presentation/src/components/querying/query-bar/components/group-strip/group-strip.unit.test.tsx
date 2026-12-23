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
import { EMPTY_QUERY, CATALOG as FIXTURE } from "../../query-bar.fixtures";

import { GroupStrip } from "./group-strip";

import type { QueryBarProperties } from "../../query-bar";
import type { QueryCatalog, QueryState } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** The fixture, its filters unique in a level only under their group. */
const CATALOG: QueryCatalog = {
  ...FIXTURE,
  groups: FIXTURE.groups.map((group) => ({
    ...group,
    levelPrefix: `${group.slug}/`,
  })),
};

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
          levelPrefix: "mersenne/",
          name: "Mersenne",
          slug: "mersenne",
        },
      ],
      filters: [{ name: "Two", slug: "two" }],
      levelPrefix: "primes/",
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

/** A tag tree per group, one tag under two parents, bare slugs. */
const TAGS: QueryCatalog = {
  ...FIXTURE,
  describeLevel: (slugs) =>
    slugs.length > 2 ? { name: "Many", title: "Every one of many" } : undefined,
  groups: [
    {
      filters: [
        {
          children: [{ name: "Stellium", slug: "sign_stellium" }],
          name: "Zodiac",
          slug: "sign_zodiac",
        },
        {
          children: [{ name: "Stellium", slug: "sign_stellium" }],
          name: "Pattern",
          slug: "sign_pattern",
        },
        { name: "Aries", slug: "sign_aries" },
        { name: "Taurus", slug: "sign_taurus" },
      ],
      name: "Sign",
      slug: "sign",
    },
    {
      filters: [{ name: "Moon", slug: "body_moon" }],
      name: "Body",
      slug: "body",
    },
  ],
};

/** The levels last handed over. */
function levels(): readonly (readonly string[])[] | undefined {
  return grouping()?.levels;
}

/** Opens a facet's menu. */
async function openFacet(name: RegExp): Promise<HTMLElement> {
  fireEvent.click(button(name));

  return screen.findByRole("tree");
}

/** The strip alone over a query it keeps, each level over the whole tree. */
function Whole(
  properties: Readonly<{
    catalog?: QueryCatalog;
    levels?: string[][];
    onCollapseAll?: (level: number) => void;
  }>,
): ReactNode {
  const { catalog = TAGS, levels, onCollapseAll } = properties;
  const [value, setValue] = useState<QueryState>(
    levels ? { ...EMPTY_QUERY, grouping: { levels } } : EMPTY_QUERY,
  );

  return (
    <GroupStrip
      catalog={catalog}
      onChange={(next) => {
        emitted.push(next);
        setValue(next);
      }}
      onCollapseAll={onCollapseAll}
      value={value}
      wholeTreeLevels
    />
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

    expect(grouping()).toStrictEqual({ levels: [["parity"]] });

    tick(tree, /^Parity/);

    expect(grouping()).toBeUndefined();
  });

  it("adds a level narrowed to a filter, narrows and widens it", async () => {
    render(<Harness />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Parity/));
    fireEvent.click(row(tree, /^Even/));

    expect(grouping()).toStrictEqual({ levels: [["parity/even"]] });
    expect(row(tree, /^Parity/).getAttribute("aria-checked")).toBe("mixed");

    fireEvent.click(row(tree, /^Odd/));

    expect(grouping()?.levels).toStrictEqual([["parity/even", "parity/odd"]]);

    tick(tree, /^Parity/);

    expect(grouping()).toStrictEqual({ levels: [["parity"]] });
  });

  it("widens a level whose last filter is cleared, and narrows an unrestricted one", async () => {
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: [["parity"]] } }}
      />,
    );
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Parity/));
    fireEvent.click(row(tree, /^Even/));

    expect(grouping()?.levels).toStrictEqual([["parity/even"]]);

    fireEvent.click(row(tree, /^Even/));

    expect(grouping()).toStrictEqual({ levels: [["parity"]] });
  });

  it("labels a narrowed level with its filters, in full in the title", () => {
    render(
      <Harness
        initial={{
          ...EMPTY_QUERY,
          grouping: { levels: [["parity/even", "parity/odd"]] },
        }}
      />,
    );
    const facet = button("Parity: Even, Odd");

    expect(facet.getAttribute("title")).toBe("Parity: Even, Odd");
    expect(facet.firstElementChild?.className).toContain("truncate");

    cleanup();
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: [["parity"]] } }}
      />,
    );

    expect(button("Parity")).toBeDefined();
  });

  it("opens one group's filters from its facet, keeping the menu open", async () => {
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: [["parity"]] } }}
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

    expect(grouping()?.levels).toStrictEqual([["parity/even", "parity/odd"]]);
    expect(screen.getByRole("tree")).toBe(tree);
  });

  it("loads a facet's filters when it opens", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();

    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: [["primes"]] } }}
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
      grouping: { levels: [["primes/two"], ["unknown"]] },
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
          grouping: { levels: [["parity/even"], ["primes"]] },
        }}
      />,
    );
    fireEvent.click(button("Parity: Even options"));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(grouping()).toStrictEqual({ levels: [["primes"]] });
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
            grouping: { levels: [["parity"], ["primes"]] },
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
        initial={{ ...EMPTY_QUERY, grouping: { levels: [["parity"]] } }}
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
          grouping: { levels: [["primes/two"]] },
        }}
      />,
    );
    const tree = await openGroups();

    expect(row(tree, /^Primes/).getAttribute("aria-checked")).toBe("mixed");
  });

  it("says a level's filters are loading, not that there are none", async () => {
    render(
      <Harness
        initial={{ ...EMPTY_QUERY, grouping: { levels: [["primes"]] } }}
      />,
    );
    fireEvent.click(button("Primes"));

    await expect(screen.findByText("Loading…")).resolves.toBeDefined();
    expect(screen.queryByText("No results")).toBeNull();
  });

  it("says a failed load could not load, and asks once more on reopening", async () => {
    const load = vi.fn<(group: string) => void>();
    const initial = { ...EMPTY_QUERY, grouping: { levels: [["primes"]] } };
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
          grouping: { levels: [["primes/two"]] },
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
          levelPrefix: "parity/",
          name: "Parity",
          slug: "parity",
        },
        {
          category: "Kinds",
          filters: [{ name: "Two", slug: "two" }],
          levelPrefix: "primes/",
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
    const narrowed = { levels: [["parity/even"]] };

    it("adds the other levels, keeping its filters", async () => {
      await take("Group by children", narrowed);

      expect(levels()).toStrictEqual([["parity/even"], ["primes"]]);
    });

    it("keeps its filter among all the descendants taken", async () => {
      await take("Group by descendants", narrowed);

      expect(levels()).toStrictEqual([
        ["parity/even", "parity/odd"],
        ["primes/two"],
      ]);
    });

    it("drops it, filters and all, when every level is cleared", async () => {
      await take("Group by children", {
        levels: [["parity/even"], ["primes"]],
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

    expect(grouping()).toStrictEqual({ levels: [["mersenne"]] });
    expect(button("Mersenne")).toBeDefined();

    fireEvent.click(row(tree, /^Two/));

    expect(levels()).toStrictEqual([["mersenne"], ["primes/two"]]);
  });

  it("marks a nested group its filter narrows", async () => {
    render(<Harness catalog={NESTED} />);
    const tree = await openGroups();

    fireEvent.click(row(tree, /^Primes/));
    fireEvent.click(row(tree, /^Mersenne/));
    fireEvent.click(row(tree, /^Three/));

    expect(levels()).toStrictEqual([["mersenne/three"]]);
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
          value={{ ...EMPTY_QUERY, grouping: { levels: [["date"]] } }}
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
            value={{ ...EMPTY_QUERY, grouping: { levels: [["parity"]] } }}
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

  describe("levels over the whole tree", () => {
    it("lists every group in a level's menu, its own slugs ticked", async () => {
      render(<Whole levels={[["sign_aries"]]} />);
      const tree = await openFacet(/^Sign: Aries$/);

      expect(row(tree, /^Body/).getAttribute("aria-checked")).toBe("false");
      expect(row(tree, /^Sign/).getAttribute("aria-checked")).toBe("mixed");
    });

    it("adds another group's slug as the next level, so as to switch", async () => {
      render(<Whole levels={[["sign_aries"], ["sign_taurus"]]} />);
      const tree = await openFacet(/^Sign: Aries$/);

      tick(tree, /^Body/);

      expect(levels()).toStrictEqual([
        ["sign_aries"],
        ["body"],
        ["sign_taurus"],
      ]);

      fireEvent.click(row(tree, /^Sign/));
      fireEvent.click(row(tree, /^Aries/));

      expect(levels()).toStrictEqual([["body"], ["sign_taurus"]]);
    });

    it("adds its own group's slug to the level, not to another of it", async () => {
      render(<Whole levels={[["sign_aries"], ["sign_taurus"]]} />);
      const tree = await openFacet(/^Sign: Aries$/);

      fireEvent.click(row(tree, /^Sign/));
      fireEvent.click(row(tree, /^Zodiac/));
      fireEvent.click(row(tree, /^Stellium/));

      expect(levels()).toStrictEqual([
        ["sign_aries", "sign_stellium"],
        ["sign_taurus"],
      ]);
    });

    it("moves a slug another level holds into this one", async () => {
      render(<Whole levels={[["sign_aries"], ["sign_taurus"]]} />);
      const tree = await openFacet(/^Sign: Aries$/);

      fireEvent.click(row(tree, /^Sign/));
      fireEvent.click(row(tree, /^Taurus/));

      expect(levels()).toStrictEqual([["sign_aries", "sign_taurus"]]);
    });

    it("toggles a tick in the opener within the last level of its group", async () => {
      render(<Whole levels={[["sign_aries"], ["body"], ["sign_taurus"]]} />);
      const tree = await openGroups();

      fireEvent.click(row(tree, /^Sign/));
      fireEvent.click(row(tree, /^Zodiac/));
      fireEvent.click(row(tree, /^Stellium/));

      expect(levels()).toStrictEqual([
        ["sign_aries"],
        ["body"],
        ["sign_taurus", "sign_stellium"],
      ]);

      fireEvent.click(row(tree, /^Aries/));

      expect(levels()).toStrictEqual([
        ["body"],
        ["sign_taurus", "sign_stellium"],
      ]);
    });

    it("ticks both rows of a tag under two parents, repeating no key", async () => {
      const error = vi.spyOn(console, "error");

      render(<Whole levels={[["sign_stellium"], ["sign_stellium"]]} />);
      const tree = await openGroups();

      fireEvent.click(row(tree, /^Sign/));
      fireEvent.click(row(tree, /^Zodiac/));
      fireEvent.click(row(tree, /^Pattern/));
      const rows = within(tree).getAllByRole("treeitem", { name: /^Stellium/ });

      expect(
        rows.map((item) => item.getAttribute("aria-checked")),
      ).toStrictEqual(["true", "true"]);
      expect(rows[0]?.dataset["key"]).not.toBe(rows[1]?.dataset["key"]);
      expect(error).not.toHaveBeenCalled();

      error.mockRestore();
    });

    it("asks the catalog to name a level", () => {
      render(
        <Whole
          levels={[["sign_aries", "sign_taurus", "body_moon"], ["body"]]}
        />,
      );

      // The title names the button too, for a screen reader.
      expect(button("Every one of many").textContent).toBe("Many");
      expect(button("Body")).toBeDefined();
    });

    it("names a level mixing groups by each", () => {
      render(<Whole levels={[["sign_aries", "body_moon"]]} />);

      expect(button("Sign: Aries, Body: Moon")).toBeDefined();
    });
  });

  describe("levels drawn while the query names none", () => {
    const catalog: QueryCatalog = {
      ...TAGS,
      defaultGroup: [["sign", "body"], ["sign"]],
    };

    it("draws them as one facet, ticking nothing, until a pick replaces them", async () => {
      render(<Whole catalog={catalog} />);
      const tree = await openGroups();

      expect(button("Sign, Body")).toBeDefined();
      expect(row(tree, /^Sign/).getAttribute("aria-checked")).toBe("false");
      expect(emitted).toStrictEqual([]);

      tick(tree, /^Body/);

      expect(levels()).toStrictEqual([["body"]]);
      expect(screen.queryByRole("button", { name: "Sign, Body" })).toBeNull();
    });

    it("replaces them from their own menu, keeping it open", async () => {
      render(<Whole catalog={catalog} />);
      const tree = await openFacet(/^Sign, Body$/);

      tick(tree, /^Body/);

      expect(levels()).toStrictEqual([["body"]]);
      expect(screen.getByRole("tree")).toBe(tree);
    });

    it("collapses all of them, and offers no move or removal", async () => {
      const onCollapseAll = vi.fn<(level: number) => void>();

      render(
        <Whole
          catalog={catalog}
          onCollapseAll={onCollapseAll}
        />,
      );
      fireEvent.click(button("Sign, Body options"));

      const remove = await screen.findByRole("menuitem", { name: "Remove" });

      expect(remove.getAttribute("aria-disabled")).toBe("true");

      fireEvent.click(screen.getByRole("menuitem", { name: "Collapse all" }));

      expect(onCollapseAll.mock.calls).toStrictEqual([[0], [1]]);
    });
  });
});
