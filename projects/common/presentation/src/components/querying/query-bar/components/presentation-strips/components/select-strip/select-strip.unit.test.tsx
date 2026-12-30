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

import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";
import { EMPTY_QUERY } from "../../../../query-bar.fixtures";
import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";

import { SelectStrip } from "./select-strip";

import type { QueryCatalog, QueryState } from "../../../../query-bar.types";
import type { Attribute } from "../../../attribute-menu/attribute-menu.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** An attribute or value Select offers, beneath a parent or at the top. */
function selectable(
  name: string,
  parent?: string,
  facts: Partial<Attribute> = {},
): Attribute {
  return {
    ...BARE_ATTRIBUTE,
    isSelectable: true,
    name,
    parents: parent === undefined ? [] : [{ order: 1, slug: parent }],
    slug: name.toLowerCase(),
    ...facts,
  };
}

/** A selectable attribute and one only its values pick, under a root. */
const HEADED: QueryCatalog = {
  attributes: [
    selectable("Fields", undefined, { isSelectable: false }),
    selectable("Parity", "fields"),
    selectable("Even", "parity"),
    selectable("Shape", "fields", { isSelectable: false }),
    selectable("Round", "shape"),
    selectable("Square"),
  ],
  displays: [],
  layouts: [],
  views: [],
};

// 🔐 Private Functions

/** Every query the strip handed over, in order. */
const emitted: QueryState[] = [];

/** The names of the facets drawn, in order. */
function facetNames(): (null | string)[] {
  return screen
    .queryAllByTestId("query-facet")
    .map((facet) => facet.textContent);
}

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

describe("select strip", () => {
  beforeEach(() => {
    cleanup();
    emitted.length = 0;
  });

  it("nests values beneath a heading's attributes", async () => {
    const tree = await openMenu("Select");
    const fields = open(tree, /^Fields/);

    expect(row(fields, /^Parity/).getAttribute("aria-level")).toBe("2");

    const parity = open(fields, /^Parity/);

    tick(parity);
    fireEvent.click(row(parity, /^Even/));

    expect(emitted.at(-1)?.selecting?.attributes).toStrictEqual([
      "parity",
      "even",
    ]);
  });

  it("gives a branch no menu for picking what is beneath it", async () => {
    const tree = await openMenu("Select");
    open(tree, /^Fields/);

    expect(screen.queryByRole("button", { name: /options$/u })).toBeNull();
  });

  it("keeps a picked attribute as the folder of those beneath it", async () => {
    const tree = await openMenu("Square", ["square", "parity"]);
    const parity = row(open(tree, /^Fields/), /^Parity/);

    expect(within(parity).queryByTestId("query-option-box")).toBeNull();
    fireEvent.click(parity);

    expect(row(parity, /^Even/)).toBeDefined();
  });

  it("drops a folder left empty from a facet's menu", async () => {
    const tree = await openMenu("Square", ["square", "round"]);
    const fields = open(tree, /^Fields/);

    expect(
      within(fields).queryByRole("treeitem", { name: /^Shape/ }),
    ).toBeNull();
  });

  it("drops a heading left empty from a facet's menu", async () => {
    const tree = await openMenu("Square", [
      "square",
      "parity",
      "even",
      "round",
    ]);

    expect(
      within(tree).queryByRole("treeitem", { name: /^Fields/ }),
    ).toBeNull();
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
      const parity = open(tree, /^Parity/);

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

  it("draws picks in their order, even one it does not offer", () => {
    render(
      <Harness
        catalog={HEADED}
        initial={{
          ...EMPTY_QUERY,
          selecting: { attributes: ["square", "gone", "parity"] },
        }}
      />,
    );

    expect(facetNames()).toStrictEqual(["Parity", "Square", "gone"]);
  });

  it("keeps the last pick where a selection is required", async () => {
    render(
      <Harness
        catalog={{ ...HEADED, requiresSelect: true }}
        initial={{ ...EMPTY_QUERY, selecting: { attributes: ["square"] } }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Square" }));

    const remove = await screen.findByRole("menuitem", { name: "Remove" });

    expect(remove.getAttribute("aria-disabled")).toBe("true");

    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Square/u }));

    expect(emitted).toStrictEqual([]);
  });

  it("stops at the most attributes a query takes, saying why", async () => {
    const tree = await openMenu("Select", ["parity"], {
      ...HEADED,
      limits: { selectingAttributes: 1 },
    });

    expect(row(tree, /^Square/).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe(
      "Most this selection takes: attributes 1.",
    );

    fireEvent.click(row(tree, /^Square/));

    expect(emitted).toStrictEqual([]);
  });

  describe("over sample attributes", () => {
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
    const catalog: QueryCatalog = {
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

  it("says the rest is loading, on a row that cannot be picked", async () => {
    const tree = await openMenu("Select", [], { ...HEADED, isLoading: true });

    expect(row(tree, /^Loading the rest/u).getAttribute("aria-disabled")).toBe(
      "true",
    );
  });
});
