import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EMPTY_QUERY, TREE_CATALOG } from "../../../../query-bar.fixtures";
import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";

import { SelectStrip } from "./select-strip";

import type {
  AttributeCatalog,
  QueryCatalog,
  QueryState,
} from "../../../../query-bar.types";
import type { Attribute } from "../../../attribute-menu/attribute-menu.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** The tree beneath a select heading. */
const HEADED: QueryCatalog = {
  ...TREE_CATALOG,
  attributes: TREE_CATALOG.attributes.map((attribute) =>
    attribute.slug === "size" || attribute.slug === "parity"
      ? { ...attribute, select: { heading: "Fields" } }
      : attribute,
  ),
};

// 🔐 Private Functions

/** Every query the strip handed over, in order. */
const emitted: QueryState[] = [];

/** The strip over a query it keeps. */
function Harness(
  properties: Readonly<{ catalog: QueryCatalog; initial: QueryState }>,
): ReactNode {
  const [value, setValue] = useState<QueryState>(properties.initial);

  return (
    <SelectStrip
      catalog={properties.catalog}
      onChange={(next) => {
        emitted.push(next);
        setValue(next);
      }}
      value={value}
    />
  );
}

/** Opens branches in turn, each inside the one before. */
function open(tree: HTMLElement, ...names: readonly RegExp[]): HTMLElement {
  let scope = tree;

  for (const name of names) {
    scope = row(scope, name);
    fireEvent.click(scope);
  }

  return scope;
}

/** The actions of one facet, opened from its name by keyboard. */
async function openActions(name: string): Promise<string[]> {
  const button = within(
    screen.getByRole("group", { name: "Select" }),
  ).getByRole("button", {
    name,
  });

  button.focus();
  fireEvent.keyDown(button, { key: "ArrowDown" });
  await screen.findByRole("menu");

  return screen.getAllByRole("menuitem").map((item) => item.textContent);
}

/** Opens the menu of the strip's opener, or of one of its facets. */
async function openMenu(
  name: string,
  selected: readonly string[] = [],
  catalog: QueryCatalog = HEADED,
): Promise<HTMLElement> {
  render(
    <Harness
      catalog={catalog}
      initial={{ ...EMPTY_QUERY, selecting: { attributes: selected } }}
    />,
  );
  fireEvent.click(
    within(screen.getByRole("group", { name: "Select" })).getByRole("button", {
      name,
    }),
  );

  // A facet's tree is under Replace; the opener's opens at once.
  if (name !== "Select") {
    fireEvent.click(await screen.findByRole("menuitem", { name: "Replace…" }));
  }

  return screen.findByRole("tree");
}

/** A row of a tree or of a branch, by the start of its name. */
function row(scope: HTMLElement, name: RegExp): HTMLElement {
  return within(scope).getByRole("treeitem", { name });
}

/** Ticks the box of a branch row. */
function tick(branch: HTMLElement): void {
  const [box] = within(branch).getAllByTestId("query-option-box");

  if (box === undefined) throw new Error("No box");

  fireEvent.click(box);
}

/** Columns and metrics in one run, metrics under a picking folder. */
const MIXED: QueryCatalog = {
  attributes: [
    { name: "Name", slug: "name", strips: ["select"] },
    { name: "Start", slug: "start", strips: ["select"] },
    { name: "Minutes", picksLeaves: true, slug: "minutes", strips: [] },
    { name: "Total", parents: ["minutes"], slug: "total", strips: ["select"] },
    { name: "Mean", parents: ["minutes"], slug: "mean", strips: ["select"] },
    { name: "Mars", slug: "mars", strips: [], title: "Body › Mars" },
    { name: "Filtered", slug: "filtered", strips: ["filter"] },
  ],
  displays: [],
  layouts: [],
  views: [],
};

/** The names of the facets drawn, in order. */
function facetNames(): (null | string)[] {
  return screen
    .queryAllByTestId("query-facet")
    .map((facet) => facet.textContent);
}

describe("select strip", () => {
  beforeEach(() => {
    cleanup();
    emitted.length = 0;
  });

  it("nests attributes beneath a heading's attributes", async () => {
    const tree = await openMenu("Select");
    const size = open(tree, /^Fields/, /^Size/);

    expect(size.getAttribute("aria-checked")).toBeNull();
    expect(row(size, /^Parity/).getAttribute("aria-level")).toBe("3");

    const parity = open(size, /^Parity/);

    tick(parity);
    fireEvent.click(row(parity, /^Even/));

    expect(emitted.at(-1)?.selecting?.attributes).toStrictEqual([
      "parity",
      "even",
    ]);
  });

  it("keeps a picked attribute as the folder of those beneath it", async () => {
    const tree = await openMenu("Square", ["square", "parity"]);
    const parity = row(open(tree, /^Fields/, /^Size/), /^Parity/);

    expect(within(parity).queryByTestId("query-option-box")).toBeNull();
    fireEvent.click(parity);

    expect(row(parity, /^Even/)).toBeDefined();
  });

  it("drops a folder left empty from a facet's menu", async () => {
    const tree = await openMenu("Even", ["even", "square"]);

    expect(within(tree).queryByRole("treeitem", { name: /^Shape/ })).toBeNull();
    expect(row(tree, /^Fields/)).toBeDefined();
  });

  describe("a facet's actions", () => {
    const draw = (): void => {
      render(
        <Harness
          catalog={HEADED}
          initial={{
            ...EMPTY_QUERY,
            selecting: { attributes: ["square", "parity"] },
          }}
        />,
      );
    };

    it("open from its name, with no ellipsis", async () => {
      draw();

      expect(screen.queryByRole("button", { name: /options$/u })).toBeNull();
      await expect(openActions("Square")).resolves.toStrictEqual([
        "Replace…",
        "Move left",
        "Move right",
        "Only",
        "Fold",
        "Remove",
      ]);
    });

    it("return the focus to the name, or to the next facet", async () => {
      draw();
      await openActions("Square");
      fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });

      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe("Square");
      });

      await openActions("Square");
      fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe("Parity");
      });
    });

    it("replace the facet, returning the focus to its name", async () => {
      draw();
      await openActions("Parity");
      fireEvent.click(screen.getByRole("menuitem", { name: "Replace…" }));
      // Listed by heading, as any selection is.
      const tree = await screen.findByRole("tree");
      const parity = open(tree, /^Fields/, /^Size/, /^Parity/);

      fireEvent.click(row(parity, /^Even/));

      expect(emitted.at(-1)?.selecting?.attributes).toStrictEqual([
        "even",
        "square",
      ]);
      await waitFor(() => {
        expect(screen.queryByRole("tree")).toBeNull();
      });
      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe("Even");
      });
    });
  });

  describe("over one ordered selection", () => {
    it("draws a pick only another strip offers as its slug", () => {
      render(
        <Harness
          catalog={MIXED}
          initial={{
            ...EMPTY_QUERY,
            selecting: { attributes: ["filtered"] },
          }}
        />,
      );

      expect(facetNames()).toStrictEqual(["filtered"]);
    });

    it("draws picks in their order, even one it does not offer", () => {
      render(
        <Harness
          catalog={MIXED}
          initial={{
            ...EMPTY_QUERY,
            selecting: { attributes: ["total", "name", "mars", "start"] },
          }}
        />,
      );

      expect(facetNames()).toStrictEqual(["Total", "Name", "Mars", "Start"]);
      expect(screen.getByTitle("Body › Mars")).toBeDefined();
    });

    it("takes every leaf from the box of a folder that picks them", async () => {
      const tree = await openMenu("Select", ["name"], MIXED);
      const folder = row(tree, /^Minutes/);

      fireEvent.click(within(folder).getByTestId("query-option-box"));

      expect(emitted.at(-1)?.selecting?.attributes).toStrictEqual([
        "name",
        "total",
        "mean",
      ]);
    });

    it("keeps the last pick where a selection is required", async () => {
      render(
        <Harness
          catalog={{ ...MIXED, requiresSelect: true }}
          initial={{ ...EMPTY_QUERY, selecting: { attributes: ["name"] } }}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Name" }));

      const remove = await screen.findByRole("menuitem", { name: "Remove" });

      expect(remove.getAttribute("aria-disabled")).toBe("true");

      fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
      fireEvent.click(screen.getByRole("button", { name: "Select" }));
      fireEvent.click(await screen.findByRole("treeitem", { name: /^Name/u }));

      expect(emitted).toStrictEqual([]);
    });
  });

  it("stops at the most attributes a query takes, saying why", async () => {
    emitted.length = 0;
    const tree = await openMenu("Select", ["parity"], {
      ...TREE_CATALOG,
      limits: { selectingAttributes: 1 },
    });
    const size = open(tree, /^Size/);

    expect(row(size, /^Square/).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe(
      "Most this selection takes: attributes 1.",
    );

    fireEvent.click(row(size, /^Square/));

    expect(emitted).toStrictEqual([]);
  });

  describe("over the shared attributes", () => {
    const attributes: readonly Attribute[] = SAMPLE_ATTRIBUTES.map(
      (attribute) => ({
        ...attribute,
        ...(["gold", "red", "shape"].includes(attribute.slug) && {
          isSelectable: true,
        }),
        ...(attribute.slug === "shape" && {
          link: "https://example.com/shape",
          links: [{ href: "https://example.com/more", label: "More" }],
          note: "Its outline",
        }),
      }),
    );
    const catalog: AttributeCatalog = {
      attributes,
      displays: [],
      layouts: [],
      views: [],
    };

    /** Renders the strip over a catalog, giving what its changes call. */
    async function openShared(): Promise<{
      onChange: (next: QueryState) => void;
      tree: HTMLElement;
    }> {
      const onChange = vi.fn<(next: QueryState) => void>();
      render(
        <SelectStrip
          catalog={catalog}
          onChange={onChange}
          value={EMPTY_QUERY}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Select" }));

      return { onChange, tree: await screen.findByRole("tree") };
    }

    beforeEach(() => {
      cleanup();
    });

    it("lists the selectable under their root's name, with notes and links", async () => {
      const { onChange, tree } = await openShared();

      expect(
        within(tree)
          .getAllByRole("treeitem")
          .map((item) => item.textContent),
      ).toStrictEqual([expect.stringMatching(/^look/)]);

      const look = open(tree, /^look/);

      expect(look.textContent).toContain("Its outline");
      expect(
        within(look)
          .getAllByRole("link")
          .map((link) => link.getAttribute("href")),
      ).toStrictEqual([
        "https://example.com/shape",
        "https://example.com/more",
      ]);

      fireEvent.click(row(look, /^shape/));

      expect(onChange).toHaveBeenLastCalledWith({
        ...EMPTY_QUERY,
        selecting: { attributes: ["shape"] },
      });
    });

    it("picks the values of an attribute that is not itself selectable", async () => {
      const { onChange, tree } = await openShared();
      const look = open(tree, /^look/);
      const box = row(look, /^color/).querySelector(
        '[data-slot="query-option-box"]',
      );
      fireEvent.click(box ?? look);

      expect(onChange).toHaveBeenLastCalledWith({
        ...EMPTY_QUERY,
        selecting: { attributes: ["red", "gold"] },
      });
    });

    it("is not drawn with nothing to select", () => {
      render(
        <SelectStrip
          catalog={{ ...catalog, attributes: SAMPLE_ATTRIBUTES }}
          onChange={vi.fn<() => void>()}
          value={EMPTY_QUERY}
        />,
      );

      expect(screen.queryByTestId("query-strip")).toBeNull();
    });
  });
});
