import { fireEvent, render, screen, within } from "@testing-library/react";
import { createElement, useState } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  QUERY_MENU_CUT_REASON,
  QUERY_MENU_LOADING_REASON,
} from "../../../query-menu-tree/query-menu-tree.constants";
import { BARE_ATTRIBUTE } from "../../query-bar.constants";

import { AttributeMenu } from "./attribute-menu";
import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "./attribute-menu.fixtures";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type { AttributeMenuProperties } from "./attribute-menu";
import type { Attribute } from "./attribute-menu.types";

// 🔐 Private Constants

const EMPTY: QueryState = { display: [], layout: "table" };

const EXTRAS: Readonly<Record<string, Partial<Attribute>>> = {
  color: { link: "https://example.com/color", note: "What it looks like" },
  label: { operators: ["CONTAINS", "IS"] },
  red: { count: 7 },
  weight: { operators: ["BETWEEN", "AT_LEAST"] },
};

const ATTRIBUTES = SAMPLE_ATTRIBUTES.map((attribute) => ({
  ...attribute,
  ...EXTRAS[attribute.slug],
}));

// 🌎 Test Helpers

type Options = Partial<Omit<AttributeMenuProperties, "onChange" | "query">> & {
  query?: QueryState;
};

/** The menu over a query it can change, and what it was asked to write. */
function open(options: Options = {}): {
  onChange: ReturnType<typeof vi.fn<(query: QueryState) => void>>;
  rerender: (next: Options) => void;
} {
  const onChange = vi.fn<(query: QueryState) => void>();

  function Harness(properties: Readonly<Options>): React.ReactNode {
    const { query: first = EMPTY, ...rest } = properties;
    const [query, setQuery] = useState(first);

    return createElement(AttributeMenu, {
      attributes: ATTRIBUTES,
      renderValuePanel: renderSampleValuePanel,
      strip: "filter",
      ...rest,
      onChange: (next: QueryState) => {
        onChange(next);
        setQuery(next);
      },
      query,
    });
  }

  const view = render(createElement(Harness, options));

  return {
    onChange,
    rerender: (next) => {
      view.rerender(createElement(Harness, next));
    },
  };
}

/** A filterable category as a query names it, before it is read. */
const named = (slug: string, parent?: string): Attribute => ({
  ...BARE_ATTRIBUTE,
  isFilterable: true,
  name: slug,
  parents: parent === undefined ? [] : [{ order: 0, slug: parent }],
  slug,
  valueType: parent === undefined ? null : "CATEGORY",
});

const row = (name: string): HTMLElement =>
  screen.getByRole("treeitem", { name });

const column = (name: string): HTMLElement =>
  screen.getByRole("tree", { name });

const names = (tree: string): (null | string)[] =>
  within(column(tree))
    .getAllByRole("treeitem")
    .map((item) => item.dataset["slug"] ?? null);

const tickBox = (name: string): void => {
  const box = row(name).querySelector('[data-slot="attribute-box"]');

  if (box === null) throw new Error(`${name} has no box`);

  fireEvent.click(box);
};

const checked = (name: string): null | string =>
  row(name).getAttribute("aria-checked");

const press = (key: string): void => {
  fireEvent.keyDown(document.activeElement ?? document.body, { key });
};

const focused = (): string | undefined =>
  document.activeElement instanceof HTMLElement
    ? document.activeElement.dataset["slug"]
    : undefined;

const search = (text: string): void => {
  fireEvent.change(screen.getByRole("combobox", { name: "Search" }), {
    target: { value: text },
  });
};

/** The label of each column shown, in order. */
function trees(): (null | string)[] {
  return screen
    .getAllByRole("tree")
    .map((tree) => tree.getAttribute("aria-label"));
}

describe(AttributeMenu, () => {
  it("lists the roots, then a root's attributes in menu order", () => {
    open({ strip: "group" });

    expect(names("Group by")).toStrictEqual(["look", "origin", "record"]);

    fireEvent.click(row("look"));

    expect(row("look").getAttribute("aria-expanded")).toBe("true");
    expect(names("look")).toStrictEqual(["color", "shape", "finish", "weight"]);
    expect(row("color").getAttribute("aria-expanded")).toBeNull();
  });

  it("picks an attribute by its name, showing its place in the order", () => {
    const { onChange } = open({ strip: "sort" });

    fireEvent.click(row("look"));
    fireEvent.click(row("shape"));
    fireEvent.click(row("color"));

    expect(onChange.mock.lastCall?.[0].sorting?.facets).toStrictEqual([
      { field: "shape", order: "ASCENDING" },
      { field: "color", order: "ASCENDING" },
    ]);
    expect(checked("color")).toBe("true");
    expect(row("color").textContent).toContain("Place 2");
    expect(checked("look")).toBe("mixed");
    expect(row("look").textContent).toContain("2 picked");
  });

  it("ticks a whole root from its box, and opens it from its name", () => {
    const { onChange } = open({ strip: "group" });

    tickBox("origin");

    expect(onChange.mock.lastCall?.[0].grouping?.facets).toStrictEqual([
      "origin",
    ]);
    expect(row("origin").getAttribute("aria-expanded")).toBe("false");
    expect(checked("origin")).toBe("true");
    expect(row("origin").textContent).toContain("Place 1");
  });

  it("opens three columns in Filter, picking a value by its name", () => {
    const { onChange } = open();

    fireEvent.click(row("look"));
    fireEvent.click(row("color"));

    expect(onChange).not.toHaveBeenCalled();
    expect(names("color")).toStrictEqual(["red", "blue", "gold", "black"]);

    fireEvent.click(row("red"));

    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { field: "color", operator: "IS", values: ["red"] },
    ]);
    expect(checked("color")).toBe("mixed");
    expect(row("color").textContent).toContain("1 picked");
    expect(row("look").textContent).toContain("1 picked");

    tickBox("color");

    expect(checked("color")).toBe("true");
    expect(checked("red")).toBe("true");
  });

  it("lists a disabled attribute and value, which nothing picks", () => {
    const { onChange } = open();

    fireEvent.click(row("record"));
    fireEvent.click(row("texture"));
    tickBox("texture");

    expect(row("texture").getAttribute("aria-disabled")).toBe("true");
    expect(screen.queryByRole("tree", { name: "texture" })).toBeNull();

    fireEvent.click(row("look"));
    fireEvent.click(row("color"));
    fireEvent.click(row("black"));

    expect(row("black").getAttribute("aria-disabled")).toBe("true");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("draws notes, links, counts, icons and a caller's row end", () => {
    const { onChange } = open({
      renderRowEnd: (attribute) =>
        createElement("button", { type: "button" }, `⋮${attribute.slug}`),
      toIcon: (attribute) => createElement("i", null, `icon-${attribute.slug}`),
    });

    fireEvent.click(row("look"));

    const link = screen.getByRole("link", { name: "Learn more about color" });

    expect(link.getAttribute("href")).toBe("https://example.com/color");

    fireEvent.click(link);

    expect(screen.queryByRole("tree", { name: "color" })).toBeNull();
    expect(row("color").textContent).toContain("What it looks like");
    expect(row("color").textContent).toContain("icon-color");

    fireEvent.click(screen.getByRole("button", { name: "⋮color" }));

    expect(screen.queryByRole("tree", { name: "color" })).toBeNull();

    fireEvent.click(row("color"));

    expect(row("red").textContent).toContain("7");
    expect(onChange).not.toHaveBeenCalled();
  });

  describe("what it opens on", () => {
    const rule = { operator: "IS", values: ["north"] } as const;

    it("shows every column over the first root and attribute", () => {
      const onOpen = vi.fn<(slug: string) => void>();
      open({ onOpen });

      expect(trees()).toStrictEqual(["Filter by", "look", "color"]);
      expect(onOpen.mock.calls).toStrictEqual([["color"]]);
    });

    it.each([
      ["group" as const, "Group by"],
      ["sort" as const, "Sort by"],
    ])("shows both columns in %s", (strip, label) => {
      open({ strip });

      expect(trees()).toStrictEqual([label, "look"]);
    });

    it.each([
      [
        "filter" as const,
        { filtering: { rules: [{ ...rule, field: "place" }] } },
        ["Filter by", "origin", "place"],
      ],
      [
        "group" as const,
        { grouping: { facets: ["place", "color"] } },
        ["Group by", "origin"],
      ],
      [
        "sort" as const,
        {
          sorting: {
            facets: [{ field: "origin", order: "ASCENDING" as const }],
          },
        },
        ["Sort by", "origin"],
      ],
    ])("starts from the first pick in %s", (strip, picked, expected) => {
      open({ query: { ...EMPTY, ...picked }, strip });

      expect(trees()).toStrictEqual(expected);
    });

    it("starts from its own or's filter, not another's", () => {
      open({
        either: "a",
        query: {
          ...EMPTY,
          filtering: {
            rules: [
              { field: "color", operator: "IS", values: ["red"] },
              { ...rule, either: "a", field: "place" },
            ],
          },
        },
      });

      expect(trees()).toStrictEqual(["Filter by", "origin", "place"]);
    });

    it("starts from the first root when the pick is not offered", () => {
      open({
        query: { ...EMPTY, grouping: { facets: ["gone"] } },
        strip: "group",
      });

      expect(trees()).toStrictEqual(["Group by", "look"]);
    });

    it("starts from the first root when the strip offers its pick no more", () => {
      open({
        attributes: SAMPLE_ATTRIBUTES.map((attribute) => ({
          ...attribute,
          isSortable: attribute.isSortable && attribute.slug !== "place",
        })),
        query: {
          ...EMPTY,
          sorting: { facets: [{ field: "place", order: "ASCENDING" }] },
        },
        strip: "sort",
      });

      expect(trees()).toStrictEqual(["Sort by", "look"]);
    });

    it("starts from the first root holding what the strip offers", () => {
      const [first] = SAMPLE_ATTRIBUTES;
      open({
        attributes: SAMPLE_ATTRIBUTES.map((attribute) => ({
          ...attribute,
          isSortable:
            attribute.isSortable &&
            !attribute.parents.some(({ slug }) => slug === first?.slug),
        })),
        strip: "sort",
      });

      expect(first?.isSortable).toBe(true);
      expect(trees()).toStrictEqual(["Sort by", "origin"]);
    });

    it("draws nothing beside no attributes", () => {
      open({ attributes: [] });

      expect(trees()).toStrictEqual(["Filter by"]);
    });
  });

  it("opens on the attribute asked for", () => {
    const onOpen = vi.fn<(slug: string) => void>();
    open({ onOpen, opensOn: "color" });

    expect(names("color")).toContain("red");
    expect(onOpen).toHaveBeenCalledExactlyOnceWith("color");
  });

  it("writes to the either it edits", () => {
    const { onChange } = open({ either: "a", opensOn: "color" });

    fireEvent.click(row("red"));

    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { either: "a", field: "color", operator: "IS", values: ["red"] },
    ]);
  });

  // Loading and limits

  it("shows loading and retry rows, and keeps the focus on what follows", () => {
    const onOpen = vi.fn<(slug: string) => void>();
    const attributes = ATTRIBUTES.filter(
      ({ parents }) => parents[0]?.slug !== "shape",
    );
    const options = { attributes, onOpen, opensOn: "shape" };
    const { rerender } = open({
      ...options,
      failedAttributes: ["shape"],
    });

    expect(row("Could not load. Retry")).toBeInstanceOf(HTMLElement);
    expect(checked("shape")).toBe("false");
    expect(row("shape").textContent).toContain("Values could not load.");

    row("Could not load. Retry").focus();
    fireEvent.click(row("Could not load. Retry"));

    expect(onOpen).toHaveBeenLastCalledWith("shape");

    rerender({ ...options, loadingAttributes: ["shape"] });

    expect(document.activeElement).toBe(row("Loading…"));

    rerender({ ...options, attributes: ATTRIBUTES });

    expect(focused()).toBe("round");
  });

  it("asks again on Space too", () => {
    const onOpen = vi.fn<(slug: string) => void>();
    open({ failedAttributes: ["color"], onOpen, opensOn: "color" });
    row("Could not load. Retry").focus();
    press(" ");

    expect(onOpen.mock.calls).toStrictEqual([["color"], ["color"]]);
  });

  it("moves to a neighbor when the focused link's row goes", () => {
    const { rerender } = open({ opensOn: "look" });
    const link = screen.getByRole("link", { name: "Learn more about color" });
    link.focus();

    rerender({
      attributes: ATTRIBUTES.filter(({ slug }) => slug !== "color"),
      opensOn: "look",
    });

    expect(focused()).toBe("shape");
  });

  it("moves to the next row when a middle one goes", () => {
    const { rerender } = open({ opensOn: "look" });
    row("shape").focus();

    rerender({
      attributes: ATTRIBUTES.filter(({ slug }) => slug !== "shape"),
      opensOn: "look",
    });

    expect(focused()).toBe("finish");
  });

  it("blocks a tick past a limit, saying why", () => {
    const { onChange } = open({
      limits: { sortingFacets: 1 },
      query: {
        ...EMPTY,
        sorting: { facets: [{ field: "place", order: "ASCENDING" }] },
      },
      strip: "sort",
    });

    fireEvent.click(row("look"));
    fireEvent.click(row("color"));

    expect(onChange).not.toHaveBeenCalled();
    expect(row("color").getAttribute("aria-disabled")).toBe("true");
    expect(row("color").textContent).toContain(
      "Sorting limit reached: facets 1.",
    );

    tickBox("color");
    row("color").focus();
    press(" ");
    press("Enter");

    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    [{ filterNodes: 1 }, "filter" as const, "Filter limit reached: 1 parts."],
    [
      { groupingFacets: 0 },
      "group" as const,
      "Grouping limit reached: facets 0.",
    ],
  ])("applies %o", (limits, strip, reason) => {
    open({ limits, strip });

    tickBox("origin");

    expect(row("origin").textContent).toContain(reason);
    expect(checked("origin")).toBe("false");
  });

  // Keyboard

  it("moves within and between columns, one tab stop each", () => {
    const onClose = vi.fn<() => void>();
    const { onChange } = open({ onClose });

    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });

    expect(focused()).toBe("look");

    press("ArrowDown");

    expect(focused()).toBe("origin");

    press("End");
    press("ArrowUp");
    press("Home");

    expect(focused()).toBe("look");

    press("ArrowRight");

    expect(focused()).toBe("color");

    press("Enter");

    expect(focused()).toBe("red");

    press("Enter");

    expect(checked("red")).toBe("true");

    press("ArrowDown");
    press(" ");

    expect(checked("blue")).toBe("true");

    for (const tree of screen.getAllByRole("tree")) {
      expect(
        tree.querySelectorAll('[role="treeitem"][tabindex="0"]'),
      ).toHaveLength(1);
    }

    press("ArrowLeft");

    expect(focused()).toBe("color");

    press(" ");

    expect(checked("color")).toBe("true");

    press("ArrowLeft");

    expect(focused()).toBe("look");
    expect(onChange).toHaveBeenCalledTimes(3);

    press("Escape");

    expect(onClose).toHaveBeenCalledExactlyOnceWith();
  });

  it("enters a column of inputs, and comes back", () => {
    open({ opensOn: "look" });
    row("weight").focus();
    press("ArrowRight");

    expect(document.activeElement).toBe(
      screen.getByRole("combobox", { name: "Comparison" }),
    );

    press("ArrowLeft");

    expect(focused()).toBe("weight");
  });

  // Search

  it("lists matches from every facet with their path, picking them", () => {
    const { onChange } = open();

    search("gol");

    expect(
      within(column("Search results"))
        .getAllByRole("treeitem")
        .map((item) => item.textContent.includes("look › color")),
    ).toStrictEqual([true, false]);

    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowUp" });
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });

    expect(onChange.mock.lastCall?.[0].filtering?.rules).toStrictEqual([
      { field: "color", operator: "IS", values: ["gold"] },
    ]);
  });

  it("opens a match as its row would", () => {
    open();

    search("weigh");
    fireEvent.click(row("weight"));

    expect(screen.queryByRole("tree", { name: "Search results" })).toBeNull();
    expect(screen.getByRole("combobox", { name: "Comparison" })).toBeInstanceOf(
      HTMLElement,
    );
    expect(row("weight").getAttribute("aria-expanded")).toBe("true");
  });

  it("says when nothing matches", () => {
    open();

    search("zzz");

    expect(screen.queryByRole("treeitem")).toBeNull();
    expect(screen.getByText("No attributes match.")).toBeInstanceOf(
      HTMLElement,
    );
  });

  it("scrolls the highlighted match into view", () => {
    const scrollIntoView = vi.fn<() => void>();
    Element.prototype.scrollIntoView = scrollIntoView;
    open();

    search("gol");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });

    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });

  it("leaves a key that is composing a character to the input", () => {
    open();

    const isLeft = fireEvent.keyDown(screen.getByRole("combobox"), {
      isComposing: true,
      key: "ArrowDown",
    });

    expect(isLeft).toBe(true);
  });

  it("says a search with too many matches is cut", () => {
    open({
      attributes: Array.from({ length: 201 }, (_, at) => ({
        ...BARE_ATTRIBUTE,
        isFilterable: true,
        name: `tone ${at}`,
        slug: `tone-${at}`,
      })),
    });

    search("tone");

    expect(screen.getByText(QUERY_MENU_CUT_REASON)).toBeDefined();
  });

  it("says the rest is loading, then opens where it would have, its search kept", () => {
    const { rerender } = open({ attributes: [], isLoading: true });

    expect(screen.getByText(QUERY_MENU_LOADING_REASON)).toBeDefined();
    expect(screen.queryAllByRole("treeitem")).toHaveLength(0);

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "color" },
    });
    expect(screen.queryByText("No attributes match.")).toBeNull();

    rerender({ attributes: ATTRIBUTES });

    expect(screen.queryByText(QUERY_MENU_LOADING_REASON)).toBeNull();
    expect(screen.getAllByRole("treeitem").length).toBeGreaterThan(0);

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "" },
    });
    expect(document.querySelectorAll("[data-level]")).toHaveLength(3);
  });

  it("keeps the attribute it was open on as the rest are read", () => {
    const { rerender } = open({
      attributes: [named("root-named"), named("color", "root-named")],
      isLoading: true,
      opensOn: "color",
    });

    rerender({ attributes: ATTRIBUTES });

    expect(row("color").getAttribute("aria-expanded")).toBe("true");
  });
});
