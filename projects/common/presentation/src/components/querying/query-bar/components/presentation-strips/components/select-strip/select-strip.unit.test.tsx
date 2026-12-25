import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { EMPTY_QUERY, TREE_CATALOG } from "../../../../query-bar.fixtures";

import { SelectStrip } from "./select-strip";

import type { QueryCatalog, QueryState } from "../../../../query-bar.types";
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
      fireEvent.click(screen.getByRole("button", { name: "Name options" }));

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
});
