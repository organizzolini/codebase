import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { EMPTY_QUERY, TREE_CATALOG } from "../../query-bar.fixtures";

import { SelectStrip } from "./select-strip";

import type { QueryCatalog, QueryState } from "../../query-bar.types";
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

  it("keeps a picked attribute as the heading of those beneath it", async () => {
    const tree = await openMenu("Square", ["square", "parity"]);
    const parity = row(open(tree, /^Fields/, /^Size/), /^Parity/);

    expect(within(parity).queryByTestId("query-option-box")).toBeNull();
    fireEvent.click(parity);

    expect(row(parity, /^Even/)).toBeDefined();
  });

  it("drops a heading left empty from a facet's menu", async () => {
    const tree = await openMenu("Even", ["even", "square"]);

    expect(within(tree).queryByRole("treeitem", { name: /^Shape/ })).toBeNull();
    expect(row(tree, /^Fields/)).toBeDefined();
  });
});
