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

import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../attribute-menu/attribute-menu.fixtures";

import { AttributeQueryStrip } from "./attribute-query-strip";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../query-link/components/query-language/query-language.types";
import type { QueryStripAdditions } from "../../../query-strip/query-strip.types";
import type { QueryCatalog } from "../../query-bar.types";
import type { AttributeStrip } from "../attribute-menu/attribute-menu.types";
import type { ReactNode } from "react";

const CATALOG: QueryCatalog = {
  attributes: SAMPLE_ATTRIBUTES,
  displays: [],
  layouts: [],
  views: [],
};
const EMPTY: QueryState = { display: [], layout: "table" };
const RED: QueryFilterRule = {
  field: "color",
  operator: "IS",
  values: ["red"],
};
const emitted: QueryState[] = [];

/** The words of each button of the strip, in order. */
function buttons(): string[] {
  return screen
    .getAllByRole("button")
    .map((button) => button.getAttribute("aria-label") ?? button.textContent);
}

/** The slugs listed in each open column, in order. */
function columnSlugs(): (string | undefined)[][] {
  return [...document.querySelectorAll<HTMLElement>("[data-level]")].map(
    (column) =>
      within(column)
        .getAllByRole("treeitem")
        .map((item) => item.dataset["slug"]),
  );
}

/** Presses Escape in what is open. */
async function escape(): Promise<void> {
  fireEvent.keyDown(document.activeElement ?? document.body, {
    key: "Escape",
  });
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
  });
}

/** A strip holding its own query, as a page does. */
function Harness(
  properties: Readonly<{
    canCollapse?: (level: number) => boolean;
    catalog?: Partial<QueryCatalog>;
    facets?: QueryStripAdditions;
    initial?: Partial<QueryState>;
    /** Takes a change later, as a router does. */
    isLate?: boolean;
    onCollapseAll?: (level: number) => void;
    strip: AttributeStrip;
  }>,
): ReactNode {
  const [value, setValue] = useState<QueryState>({
    ...EMPTY,
    ...properties.initial,
  });

  return (
    <AttributeQueryStrip
      canCollapse={properties.canCollapse}
      catalog={{ ...CATALOG, ...properties.catalog }}
      facets={properties.facets}
      onChange={(next) => {
        emitted.push(next);
        if (properties.isLate) setTimeout(setValue, 0, next);
        else setValue(next);
      }}
      onCollapseAll={properties.onCollapseAll}
      renderValuePanel={renderSampleValuePanel}
      strip={properties.strip}
      value={value}
    />
  );
}

/** The word before each facet. */
function joins(): (string | undefined)[] {
  return screen
    .getAllByTestId("query-facet")
    .map(
      (facet) =>
        facet.querySelector('[data-slot="query-facet-join"]')?.textContent,
    );
}

/** Presses a button and waits for what it opens. */
async function open(
  name: RegExp | string,
  role: "dialog" | "menu" = "dialog",
): Promise<HTMLElement> {
  fireEvent.click(screen.getByRole("button", { name }));

  return await screen.findByRole(role);
}

/** The tree row of an attribute. */
function row(slug: string): HTMLElement {
  const found = screen
    .getAllByRole("treeitem")
    .find((item) => item.dataset["slug"] === slug);

  if (found === undefined) throw new Error(`No row of ${slug}.`);

  return found;
}

/** What the last change selects. */
function selected(): readonly string[] | undefined {
  return emitted.at(-1)?.selecting?.attributes;
}

/** Ticks a row's box. */
function tick(slug: string): void {
  fireEvent.click(
    row(slug).querySelector('[data-slot="attribute-box"]') ?? row(slug),
  );
}

describe(AttributeQueryStrip, () => {
  beforeEach(() => {
    cleanup();
    emitted.length = 0;
  });

  it("opens the attribute menu from the opener, with row actions", async () => {
    render(
      <Harness
        initial={{ filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );
    await open("Filter");

    expect(screen.getByTestId("attribute-menu")).toBeDefined();

    fireEvent.click(row("look"));

    expect(screen.getByRole("button", { name: "color options" })).toBeDefined();
  });

  it("draws a filter's name, operator and values", async () => {
    render(
      <Harness
        initial={{ filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );

    expect(buttons()).toStrictEqual(["Filter", "color", "is any of", "red"]);

    await open("color", "menu");

    expect(screen.getByRole("menuitem", { name: "Or…" })).toBeDefined();
  });

  it("changes a filter's comparison from its operator", async () => {
    render(
      <Harness
        initial={{ filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );
    await open("is any of", "menu");
    fireEvent.click(screen.getByRole("menuitemradio", { name: "is none of" }));

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { ...RED, negated: true },
    ]);
  });

  it("opens a filter's values on its attribute, and returns to page one", async () => {
    render(
      <Harness
        initial={{
          filtering: { rules: [RED] },
          pagination: { page: 3, size: 50 },
        }}
        strip="filter"
      />,
    );
    await open("red");
    tick("blue");

    expect(emitted.at(-1)).toMatchObject({
      filtering: { rules: [{ field: "color", values: ["red", "blue"] }] },
      pagination: { page: 1 },
    });

    await escape();

    expect(document.activeElement?.textContent).toBe("red, blue");
  });

  it("joins an or from the facet, drawn together", async () => {
    render(
      <Harness
        initial={{
          filtering: {
            rules: [RED, { field: "place", operator: "IS", values: ["north"] }],
          },
        }}
        strip="filter"
      />,
    );
    await open("color", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));
    await screen.findByRole("dialog");
    fireEvent.click(row("look"));
    fireEvent.click(row("shape"));
    tick("round");

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { ...RED, either: "or-1" },
      { field: "place", operator: "IS", values: ["north"] },
      { either: "or-1", field: "shape", operator: "IS", values: ["round"] },
    ]);

    await escape();

    expect(
      buttons().filter((name) => /color|shape|place/.test(name)),
    ).toStrictEqual(["color", "shape", "place"]);
    expect(joins()).toStrictEqual([undefined, "or", "and"]);
    expect(emitted.at(-1)?.filtering?.rules[0]?.either).toBe("or-1");
  });

  describe("the words between filters", () => {
    const PLACED = {
      field: "place",
      operator: "IS",
      values: ["north"],
    } as const;
    const ROUND = {
      field: "shape",
      operator: "IS",
      values: ["round"],
    } as const;
    const either = "a";

    it.each([
      ["none before the first", [RED], [undefined]],
      ["and between plain filters", [RED, PLACED], [undefined, "and"]],
      [
        "or within an or, and between two of them",
        [
          { ...RED, either },
          { ...PLACED, either },
          { ...ROUND, either: "b" },
          { ...RED, either: "b" },
          PLACED,
        ],
        [undefined, "or", "and", "or", "and"],
      ],
    ])("draws %s", (_words, rules, expected) => {
      render(
        <Harness
          initial={{ filtering: { rules } }}
          strip="filter"
        />,
      );

      expect(joins()).toStrictEqual(expected);
      // A word is no button.
      expect(
        buttons().filter((name) => /^(?:and|or)/iu.test(name)),
      ).toStrictEqual([]);
    });

    it("draws and after a page's own facet, such as the days", () => {
      render(
        <Harness
          facets={{ before: [{ key: "days", label: "December" }] }}
          initial={{ filtering: { rules: [RED] } }}
          strip="filter"
        />,
      );

      expect(joins()).toStrictEqual([undefined, "and"]);
    });

    it("draws none between groups", () => {
      render(
        <Harness
          initial={{ grouping: { facets: ["color", "shape"] } }}
          strip="group"
        />,
      );

      expect(joins()).toStrictEqual([undefined, undefined]);
    });
  });

  it("leaves a plain filter when an or closes with no tick", async () => {
    render(
      <Harness
        initial={{ filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );
    await open("color", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));
    await screen.findByRole("dialog");
    await escape();

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([RED]);
  });

  it.each(["facet", "row"])(
    "opens an or from a %s though the query changes later",
    async (from) => {
      render(
        <Harness
          initial={{ filtering: { rules: [RED] } }}
          strip="filter"
          isLate
        />,
      );
      if (from === "row") {
        await open("Filter");
        fireEvent.click(row("look"));
        await open("color options", "menu");
      } else {
        await open("color", "menu");
      }
      fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));

      await waitFor(() => {
        expect(screen.getByRole("dialog").textContent).toContain("shape");
        expect(buttons()).toContain("color");
      });
      await waitFor(() => {
        expect(screen.getAllByTestId("attribute-menu")).toHaveLength(1);
      });

      fireEvent.click(row("shape"));
      tick("round");

      await waitFor(() => {
        expect(buttons()).toContain("shape");
        expect(joins()).toStrictEqual([undefined, "or"]);
      });
    },
  );

  it("joins an or from a row of the opener's menu", async () => {
    render(
      <Harness
        initial={{ filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );
    await open("Filter");
    fireEvent.click(row("look"));
    await open("color options", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));

    await waitFor(() => {
      expect(screen.getAllByTestId("attribute-menu")).toHaveLength(1);
    });
    fireEvent.click(row("shape"));
    tick("round");

    expect(emitted.at(-1)?.filtering?.rules.at(-1)?.either).toBe("or-1");
  });

  it("keeps an or open when it is chosen again from a row", async () => {
    render(
      <Harness
        initial={{ filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );
    await open("color", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));
    await screen.findByRole("dialog");
    fireEvent.click(row("look"));
    await open("color options", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));

    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    expect(screen.getAllByTestId("attribute-menu")).toHaveLength(1);

    fireEvent.click(row("shape"));
    tick("round");

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { ...RED, either: "or-1" },
      { either: "or-1", field: "shape", operator: "IS", values: ["round"] },
    ]);
  });

  it("keeps an or open on its other part when the first is cleared", async () => {
    render(
      <Harness
        initial={{
          filtering: {
            rules: [
              { ...RED, either: "or-1" },
              {
                either: "or-1",
                field: "shape",
                operator: "IS",
                values: ["round"],
              },
            ],
          },
        }}
        strip="filter"
      />,
    );
    await open("red");
    tick("red");

    await waitFor(() => {
      expect(row("round")).toBeDefined();
    });
    await escape();

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { field: "shape", operator: "IS", values: ["round"] },
    ]);
  });

  it("focuses the opener when clearing its last value takes the facet away", async () => {
    render(
      <Harness
        initial={{ filtering: { rules: [RED] } }}
        strip="filter"
      />,
    );
    await open("red");
    tick("red");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    await waitFor(() => {
      expect(document.activeElement?.textContent).toBe("Filter");
    });
  });

  it("never removes a required filter", async () => {
    render(
      <Harness
        initial={{
          filtering: {
            rules: [{ field: "status", operator: "IS", values: ["open"] }],
          },
        }}
        strip="filter"
      />,
    );
    await open("status", "menu");

    expect(screen.queryByRole("menuitem", { name: "Remove" })).toBeNull();
    expect(screen.queryByRole("menuitem", { name: "Or…" })).toBeNull();
  });

  it("changes a required filter", async () => {
    render(
      <Harness
        initial={{
          filtering: {
            rules: [{ field: "status", operator: "IS", values: ["open"] }],
          },
        }}
        strip="filter"
      />,
    );
    await open("open");
    tick("open");

    expect(emitted).toStrictEqual([]);

    tick("closed");
    tick("open");

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      { field: "status", operator: "ANY", values: ["open"] },
    ]);
  });

  it("moves the focus to a neighbor after Remove, and keeps it after Only", async () => {
    render(
      <Harness
        initial={{
          sorting: {
            facets: [
              { field: "color", order: "ASCENDING" },
              { field: "shape", order: "ASCENDING" },
              { field: "place", order: "ASCENDING" },
            ],
          },
        }}
        strip="sort"
      />,
    );
    await open("Sorted by color, ascending", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

    await waitFor(() => {
      expect(document.activeElement?.textContent).toBe("shape");
    });
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    await open("Sorted by place, ascending", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Only" }));

    await waitFor(() => {
      expect(document.activeElement?.textContent).toBe("place");
    });
    expect(emitted.at(-1)?.sorting?.facets).toStrictEqual([
      { field: "place", order: "ASCENDING" },
    ]);
  });

  it("draws caller facets around its own", () => {
    render(
      <AttributeQueryStrip
        catalog={CATALOG}
        facets={{
          after: [{ key: "after", label: "after" }],
          before: [{ key: "before", label: "before" }],
        }}
        onChange={vi.fn<(next: QueryState) => void>()}
        renderValuePanel={renderSampleValuePanel}
        strip="filter"
        value={{ ...EMPTY, filtering: { rules: [RED] } }}
      />,
    );

    expect(buttons()).toStrictEqual([
      "Filter",
      "before",
      "color",
      "is any of",
      "red",
      "after",
    ]);
  });

  it("names a root in Group, steps a facet and collapses from its first", async () => {
    const onCollapseAll = vi.fn<(level: number) => void>();
    render(
      <Harness
        initial={{ grouping: { facets: ["place", "look"] } }}
        onCollapseAll={onCollapseAll}
        strip="group"
      />,
    );
    await open("look (4)", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Collapse all" }));

    expect(onCollapseAll).toHaveBeenCalledExactlyOnceWith(1);
  });

  it("counts a root's attributes before a facet's place", async () => {
    const onCollapseAll = vi.fn<(level: number) => void>();
    render(
      <Harness
        initial={{ grouping: { facets: ["look", "place"] } }}
        onCollapseAll={onCollapseAll}
        strip="group"
      />,
    );
    await open("place", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Collapse all" }));

    expect(onCollapseAll).toHaveBeenCalledExactlyOnceWith(4);
  });

  it("opens a range filter's values on its number, and joins with Or", async () => {
    cleanup();
    emitted.length = 0;
    render(
      <Harness
        initial={{
          filtering: {
            rules: [
              { field: "weight-by-hundred", operator: "IS", values: ["0"] },
            ],
          },
        }}
        strip="filter"
      />,
    );
    await open("0–99", "dialog");

    expect(
      screen
        .getByRole("treeitem", { name: "0–99" })
        .getAttribute("aria-checked"),
    ).toBe("true");

    await escape();
    await open("By hundred", "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));
    fireEvent.click(await screen.findByRole("treeitem", { name: "Other" }));

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      {
        either: "or-1",
        field: "weight-by-hundred",
        operator: "IS",
        values: ["0", "other"],
      },
    ]);
  });

  it("changes a facet's step", async () => {
    render(
      <Harness
        initial={{ grouping: { facets: ["weight-by-ten"] } }}
        strip="group"
      />,
    );
    await open("By ten", "menu");
    fireEvent.click(screen.getByRole("menuitemradio", { name: "By hundred" }));

    expect(emitted.at(-1)?.grouping?.facets).toStrictEqual([
      "weight-by-hundred",
    ]);
  });

  describe("sorting", () => {
    const sorts = {
      exclusiveSorts: [["shape", "color"]],
      sorts: [{ name: "Count", slug: "count" }],
    };

    beforeEach(() => {
      cleanup();
      emitted.length = 0;
    });

    it("offers the other sorts under Results, with no box on the root", async () => {
      render(
        <Harness
          catalog={sorts}
          strip="sort"
        />,
      );
      await open("Sort");

      expect(row("sorting-results").textContent).toContain("Results");
      expect(row("sorting-results").getAttribute("aria-checked")).toBeNull();
      expect(row("look").getAttribute("aria-checked")).toBeNull();
      expect(row("origin").getAttribute("aria-checked")).toBe("false");

      fireEvent.click(row("sorting-results"));
      tick("count");

      expect(emitted.at(-1)?.sorting?.facets).toStrictEqual([
        { field: "count", order: "ASCENDING" },
      ]);
    });

    it("lets a sort of an exclusive set replace the other", async () => {
      render(
        <Harness
          catalog={{ ...sorts, limits: { sortingFacets: 2 } }}
          initial={{
            sorting: {
              facets: [
                { field: "shape", order: "DESCENDING" },
                { field: "place", order: "ASCENDING" },
              ],
            },
          }}
          strip="sort"
        />,
      );
      await open("Sort");
      fireEvent.click(row("look"));

      expect(row("color").getAttribute("aria-disabled")).toBeNull();

      tick("color");

      expect(emitted.at(-1)?.sorting?.facets).toStrictEqual([
        { field: "color", order: "ASCENDING" },
        { field: "place", order: "ASCENDING" },
      ]);
    });

    it("blocks a tick past the attributes a sort may reach", async () => {
      render(
        <Harness
          catalog={{ limits: { sortingAttributes: 3 } }}
          strip="sort"
        />,
      );
      await open("Sort");

      expect(row("look").getAttribute("aria-disabled")).toBeNull();
      expect(row("look").textContent).toContain(
        "Sorting limit reached: attributes 3.",
      );

      tick("look");

      expect(emitted).toStrictEqual([]);
    });
  });

  describe("a standing sort", () => {
    const standing = {
      defaultSort: { field: "place", order: "ASCENDING" },
    } as const;

    beforeEach(() => {
      cleanup();
      emitted.length = 0;
    });

    it("draws the default, which can only be reversed", async () => {
      render(
        <Harness
          catalog={standing}
          strip="sort"
        />,
      );
      await open("Sorted by place, ascending", "menu");

      expect(
        screen.getAllByRole("menuitem").map((item) => item.textContent),
      ).toStrictEqual(["Descending"]);

      fireEvent.click(screen.getByRole("menuitem", { name: "Descending" }));

      expect(emitted.at(-1)?.sorting?.facets).toStrictEqual([
        { field: "place", order: "DESCENDING" },
      ]);
    });

    it("gives a row of the default no other action, and keeps it ticked", async () => {
      render(
        <Harness
          catalog={standing}
          strip="sort"
        />,
      );
      await open("Sort");
      fireEvent.click(row("origin"));
      tick("place");

      expect(emitted).toStrictEqual([]);
      expect(row("place").textContent).toContain(
        "The default sort can only be reversed.",
      );
      expect(row("place").getAttribute("aria-disabled")).toBe("true");

      await open("place options", "menu");

      expect(
        screen.getAllByRole("menuitem").map((item) => item.textContent),
      ).toStrictEqual(["Descending"]);
    });

    it("gives way to a sort picked, never written and never counted", async () => {
      render(
        <Harness
          catalog={{ ...standing, limits: { sortingFacets: 1 } }}
          strip="sort"
        />,
      );
      await open("Sort");
      fireEvent.click(row("look"));
      tick("color");

      expect(emitted.at(-1)?.sorting?.facets).toStrictEqual([
        { field: "color", order: "ASCENDING" },
      ]);
    });

    it("stands after sorts outside its exclusive set, unwritten", async () => {
      render(
        <Harness
          catalog={{ ...standing, exclusiveSorts: [["place", "color"]] }}
          initial={{
            sorting: { facets: [{ field: "shape", order: "ASCENDING" }] },
          }}
          strip="sort"
        />,
      );

      expect(buttons()).toStrictEqual([
        "Sort",
        "Sorted by shape, ascending",
        "Sorted by place, ascending",
      ]);

      await open("Sorted by shape, ascending", "menu");

      expect(
        screen
          .getByRole("menuitem", { name: "Move right" })
          .getAttribute("aria-disabled"),
      ).toBe("true");
      expect(
        screen
          .getByRole("menuitem", { name: "Only" })
          .getAttribute("aria-disabled"),
      ).toBe("true");

      fireEvent.click(screen.getByRole("menuitem", { name: "Descending" }));

      expect(emitted.at(-1)?.sorting?.facets).toStrictEqual([
        { field: "shape", order: "DESCENDING" },
      ]);
    });

    it("orders by relevance while something is scored, and offers it only then", async () => {
      const attributes = SAMPLE_ATTRIBUTES.map((attribute) =>
        attribute.slug === "label"
          ? { ...attribute, operators: ["MATCHES"] }
          : attribute,
      );
      render(
        <Harness
          catalog={{ attributes }}
          initial={{
            filtering: {
              rules: [{ field: "label", operator: "MATCHES", values: ["a"] }],
            },
          }}
          strip="sort"
        />,
      );

      expect(buttons()).toStrictEqual([
        "Sort",
        "Sorted by Relevance, descending",
      ]);

      cleanup();
      render(
        <Harness
          catalog={{ attributes }}
          strip="sort"
        />,
      );
      await open("Sort");

      expect(
        within(screen.getByTestId("attribute-menu")).queryByText("Results"),
      ).toBeNull();
    });
  });

  describe("selecting", () => {
    /** Color is listed for its values alone; shape is picked itself. */
    const attributes = SAMPLE_ATTRIBUTES.map((attribute) => ({
      ...attribute,
      isSelectable: ["gold", "red", "round", "shape"].includes(attribute.slug),
    }));

    it("opens roots, attributes and values in columns of their own", async () => {
      render(
        <Harness
          catalog={{ attributes }}
          strip="select"
        />,
      );
      await open("Select");

      fireEvent.click(row("shape"));

      expect(columnSlugs()).toStrictEqual([
        ["look"],
        ["color", "shape", "finish"],
        ["round"],
      ]);

      tick("shape");
      tick("round");

      expect(selected()).toStrictEqual(["shape", "round"]);
      expect(row("look").textContent).toContain("2");
      expect(row("shape").getAttribute("aria-checked")).toBe("true");
    });

    it("picks the values of an attribute that cannot be picked itself", async () => {
      render(
        <Harness
          catalog={{ attributes }}
          strip="select"
        />,
      );
      await open("Select");
      fireEvent.click(row("look"));
      tick("color");

      expect(selected()).toStrictEqual(["red", "gold"]);

      tick("color");

      expect(selected()).toStrictEqual([]);
    });

    it("draws picks in their order, even one not offered, and moves them", async () => {
      render(
        <Harness
          catalog={{ attributes }}
          initial={{ selecting: { attributes: ["round", "gone", "shape"] } }}
          strip="select"
        />,
      );

      expect(buttons()).toStrictEqual(["Select", "round", "gone", "shape"]);

      await open("shape", "menu");
      fireEvent.click(screen.getByRole("menuitem", { name: "Move left" }));

      expect(selected()).toStrictEqual(["round", "shape", "gone"]);
    });

    it("keeps the last pick where a selection is required", async () => {
      render(
        <Harness
          catalog={{ attributes, requiresSelect: true }}
          initial={{ selecting: { attributes: ["shape"] } }}
          strip="select"
        />,
      );
      await open("shape", "menu");

      expect(screen.queryByRole("menuitem", { name: "Remove" })).toBeNull();

      await escape();
      await open("Select");
      fireEvent.click(row("look"));
      tick("shape");

      expect(emitted).toStrictEqual([]);
      expect(row("shape").textContent).toContain(
        "At least one must stay selected.",
      );
    });

    it("stops at the most attributes a query takes, metrics apart", async () => {
      render(
        <Harness
          catalog={{
            attributes,
            limits: { selectingAttributes: 1 },
            metrics: [{ name: "Mean", slug: "mean" }],
          }}
          initial={{ selecting: { attributes: ["shape"] } }}
          strip="select"
        />,
      );
      await open("Select");
      fireEvent.click(row("look"));
      tick("finish");

      expect(emitted).toStrictEqual([]);
      expect(row("finish").textContent).toContain(
        "Selecting limit reached: attributes 1.",
      );

      fireEvent.click(row("metric:selecting-metrics"));
      tick("metric:mean");

      expect(emitted.at(-1)?.selecting).toStrictEqual({
        attributes: ["shape"],
        metrics: ["mean"],
      });
    });

    it("lists metrics by branch, with their icons", async () => {
      render(
        <Harness
          catalog={{
            attributes: SAMPLE_ATTRIBUTES,
            metrics: [
              {
                children: [
                  {
                    icon: <svg data-testid="mean-icon" />,
                    name: "Mean",
                    slug: "mean",
                  },
                  { name: "Most", slug: "most" },
                ],
                name: "Counts",
                slug: "counts",
              },
            ],
          }}
          initial={{ selecting: { attributes: [], metrics: ["most"] } }}
          strip="select"
        />,
      );

      expect(buttons()).toStrictEqual(["Select", "Most"]);

      await open("Select");
      tick("metric:counts");

      expect(emitted.at(-1)?.selecting).toStrictEqual({
        attributes: [],
        metrics: ["most", "mean"],
      });
      expect(screen.getAllByTestId("mean-icon").length).toBeGreaterThan(0);
    });

    it("draws nothing with nothing to select, but waits for what loads", () => {
      const { rerender } = render(<Harness strip="select" />);

      expect(screen.queryByRole("button", { name: "Select" })).toBeNull();

      rerender(
        <Harness
          catalog={{ isLoading: true }}
          strip="select"
        />,
      );

      expect(screen.getByRole("button", { name: "Select" })).toBeDefined();
    });
  });

  it("draws the catalog's icons in facets and menu rows", async () => {
    render(
      <Harness
        catalog={{ toIcon: ({ slug }) => <i data-testid={`icon-${slug}`} /> }}
        initial={{ grouping: { facets: ["color"] } }}
        strip="group"
      />,
    );

    expect(
      within(screen.getByRole("button", { name: /^color/u })).getByTestId(
        "icon-color",
      ),
    ).toBeDefined();

    await open("Group");

    expect(within(row("look")).getByTestId("icon-look")).toBeDefined();
  });

  it("never sorts by relevance where the catalog ranks nothing", () => {
    const attributes = SAMPLE_ATTRIBUTES.map((attribute) =>
      attribute.slug === "label"
        ? { ...attribute, operators: ["MATCHES"] }
        : attribute,
    );
    render(
      <Harness
        catalog={{ attributes, isRanked: false }}
        initial={{
          filtering: {
            rules: [{ field: "label", operator: "MATCHES", values: ["a"] }],
          },
        }}
        strip="sort"
      />,
    );

    expect(buttons()).toStrictEqual(["Sort"]);
  });

  it("draws the default grouping while there is none, a pick taking its place", async () => {
    render(
      <Harness
        catalog={{ defaultGroup: ["color"] }}
        strip="group"
      />,
    );

    expect(buttons()).toStrictEqual(["Group", "color"]);

    await open("Group");
    fireEvent.click(row("look"));
    tick("shape");

    expect(emitted.at(-1)?.grouping).toStrictEqual({ facets: ["shape"] });
  });

  it("writes no grouping for the default alone", async () => {
    render(
      <Harness
        catalog={{ defaultGroup: ["color", "shape"] }}
        strip="group"
      />,
    );

    await open(/^shape/u, "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

    expect(emitted.at(-1)?.grouping).toStrictEqual({ facets: ["color"] });

    await open(/^color/u, "menu");
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

    expect(emitted.at(-1)?.grouping).toBeUndefined();
    expect(buttons()).toStrictEqual(["Group", "color", "shape"]);
  });

  it("offers no Remove on a default facet standing alone", async () => {
    render(
      <Harness
        catalog={{ defaultGroup: ["color"] }}
        strip="group"
      />,
    );

    await open(/^color/u, "menu");

    expect(screen.getByRole("menuitem", { name: "Only" })).toBeDefined();
    expect(screen.queryByRole("menuitem", { name: "Remove" })).toBeNull();
  });

  it("offers no Collapse all where a facet has nothing open", async () => {
    const canCollapse = vi.fn<(level: number) => boolean>(() => false);
    render(
      <Harness
        canCollapse={canCollapse}
        initial={{ grouping: { facets: ["look", "place"] } }}
        onCollapseAll={vi.fn<(level: number) => void>()}
        strip="group"
      />,
    );
    await open(/^place/u, "menu");

    expect(screen.queryByRole("menuitem", { name: "Collapse all" })).toBeNull();
    // A root counts its attributes, each a facet of the results.
    expect(canCollapse).toHaveBeenLastCalledWith(4);
  });
});
