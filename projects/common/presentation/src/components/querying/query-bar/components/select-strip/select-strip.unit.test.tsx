import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EMPTY_QUERY } from "../../query-bar.fixtures";

import { SelectStrip } from "./select-strip";

import type { QueryCatalog, QueryState } from "../../query-bar.types";

// 🔐 Private Constants

/** Two picks, and a heading over two more. */
const CATALOG: QueryCatalog = {
  displays: [],
  fields: [],
  groups: [],
  layouts: [],
  selects: [
    { name: "Name", slug: "name" },
    { name: "Start", slug: "start" },
    {
      children: [
        { name: "Mars", slug: "mars", title: "Body › Mars" },
        { name: "Venus", slug: "venus" },
      ],
      name: "Bodies",
      picksLeaves: true,
      slug: "bodies",
    },
  ],
  views: [],
};

// 🔐 Private Functions

/** The names of the facets drawn, in order. */
function facetNames(): (null | string)[] {
  return screen
    .queryAllByTestId("query-facet")
    .map((facet) => facet.textContent);
}

/** Opens a facet's ellipsis menu. */
async function openOptions(name: string): Promise<void> {
  fireEvent.click(screen.getByRole("button", { name: `${name} options` }));
  await screen.findByRole("menu");
}

/** Renders the strip over a selection, returning what it hands over. */
function renderStrip(
  selecting?: readonly string[],
  catalog: QueryCatalog = CATALOG,
): (next: QueryState) => void {
  const onChange = vi.fn<(next: QueryState) => void>();

  render(
    <SelectStrip
      catalog={catalog}
      onChange={onChange}
      value={{ ...EMPTY_QUERY, ...(selecting && { selecting }) }}
    />,
  );

  return onChange;
}

/** The selection last handed over. */
function selected(
  onChange: (next: QueryState) => void,
): readonly string[] | undefined {
  return vi.mocked(onChange).mock.lastCall?.[0].selecting;
}

describe(SelectStrip, () => {
  it("draws the picks in the order listed, across the tree's branches", () => {
    renderStrip(["mars", "start", "venus", "name"]);

    expect(facetNames()).toStrictEqual(["Mars", "Start", "Venus", "Name"]);
    expect(screen.getByTitle("Body › Mars")).toBeDefined();
  });

  it("names a pick the tree lacks by its slug, or draws it as described", () => {
    renderStrip(["gone"]);
    renderStrip(["gone"], {
      ...CATALOG,
      describeSelect: (slug) => ({ name: slug.toUpperCase() }),
    });

    expect(facetNames()).toStrictEqual(["gone", "GONE"]);
  });

  it("draws no facet while no selection is named, nor for an empty one", () => {
    renderStrip();
    renderStrip([]);

    expect(facetNames()).toStrictEqual([]);
  });

  it("moves a pick past one of another branch", async () => {
    const onChange = renderStrip(["mars", "start"]);

    await openOptions("Start");
    fireEvent.click(screen.getByRole("menuitem", { name: "Move left" }));

    expect(selected(onChange)).toStrictEqual(["start", "mars"]);
  });

  it("moves a pick only within its run", async () => {
    const onChange = renderStrip(["name", "mars", "start"], {
      ...CATALOG,
      selectRun: (slug) => (slug === "mars" ? "body" : "column"),
    });

    await openOptions("Start");

    expect(
      screen
        .getByRole("menuitem", { name: "Move right" })
        .getAttribute("aria-disabled"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("menuitem", { name: "Move left" }));

    expect(selected(onChange)).toStrictEqual(["start", "mars", "name"]);
  });

  it("empties the selection as the last pick is removed", async () => {
    const onChange = renderStrip(["name"]);

    await openOptions("Name");
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

    expect(selected(onChange)).toStrictEqual([]);
  });

  it("keeps the last pick where a selection is required", async () => {
    const onChange = renderStrip(["name"], {
      ...CATALOG,
      requiresSelect: true,
    });

    await openOptions("Name");

    expect(
      screen
        .getByRole("menuitem", { name: "Remove" })
        .getAttribute("aria-disabled"),
    ).toBe("true");

    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: /^Name/u }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("takes every leaf from the box of a heading that picks them, never itself", async () => {
    const onChange = renderStrip(["name"]);

    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    const heading = await screen.findByRole("treeitem", { name: /^Bodies/u });
    fireEvent.click(within(heading).getByTestId("query-option-box"));

    expect(selected(onChange)).toStrictEqual(["name", "mars", "venus"]);
    expect(within(heading).queryByRole("button")).toBeNull();
  });
});
