import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { createElement, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  renderSampleValuePanel,
  SAMPLE_ATTRIBUTES,
} from "../attribute-menu/attribute-menu.fixtures";

import { QuerySheet } from "./query-sheet";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type { Attribute } from "../attribute-menu/attribute-menu.types";
import type { FilterDateRange } from "../date-facet/date-facet.types";
import type { QuerySheetProperties } from "./query-sheet";

// 🔐 Private Constants

const EMPTY: QueryState = { display: [], layout: "table" };

const PICKED: QueryState = {
  ...EMPTY,
  filtering: {
    rules: [
      { field: "status", operator: "IS", values: ["open"] },
      { either: "or-1", field: "shape", operator: "IS", values: ["round"] },
      { either: "or-1", field: "color", operator: "IS", values: ["red"] },
    ],
  },
  grouping: { facets: ["color", "shape"] },
  sorting: { facets: [{ field: "place", order: "DESCENDING" }] },
};

const EXTRAS: Readonly<Record<string, Partial<Attribute>>> = {
  color: { note: "What it looks like" },
  label: { operators: ["CONTAINS", "IS"] },
  red: { count: 7, link: "https://example.com/red", note: "A warm one" },
};

const ATTRIBUTES = SAMPLE_ATTRIBUTES.map((attribute) => ({
  ...attribute,
  ...EXTRAS[attribute.slug],
}));

const toDate = (): FilterDateRange => ({
  navigation: {
    next: vi.fn<() => void>(),
    prev: vi.fn<() => void>(),
    title: "March 2026",
    today: vi.fn<() => void>(),
  },
  picker: {
    onApply: vi.fn<() => void>(),
    range: { from: "2026-03-01", to: "2026-03-31" },
    timeZone: "UTC",
  },
});

// 🌎 Test Helpers

type Options = Partial<Omit<QuerySheetProperties, "onChange" | "query">> & {
  query?: QueryState;
};

/** The sheet over a query it can change, beside a page with a box. */
function show(options: Options = {}): {
  last: () => QueryState | undefined;
  onChange: ReturnType<typeof vi.fn<(query: QueryState) => void>>;
  /** Changes the query as something outside the sheet would. */
  set: (query: QueryState) => void;
} {
  const onChange = vi.fn<(query: QueryState) => void>();
  const outside = vi.fn<(query: QueryState) => void>();

  function Harness(): React.ReactNode {
    const { query: first = EMPTY, ...rest } = options;
    const [query, setQuery] = useState(first);
    outside.mockImplementation(setQuery);

    return createElement(
      "main",
      null,
      createElement("input", { "aria-label": "Page box" }),
      createElement(QuerySheet, {
        attributes: ATTRIBUTES,
        isPhone: true,
        renderValuePanel: renderSampleValuePanel,
        ...rest,
        onChange: (next: QueryState) => {
          onChange(next);
          setQuery(next);
        },
        query,
      }),
    );
  }

  render(createElement(Harness));

  return {
    last: () => onChange.mock.lastCall?.[0],
    onChange,
    set: (next) => {
      act(() => {
        outside(next);
      });
    },
  };
}

const button = (name: RegExp | string): HTMLElement =>
  screen.getByRole("button", { name });

const press = (name: RegExp | string): void => {
  fireEvent.click(button(name));
};

/** A press with all its events, as a mouse makes them. */
const pressFully = (element: HTMLElement): void => {
  fireEvent.pointerDown(element, { button: 0, pointerType: "mouse" });
  // A browser moves the focus unless the press is prevented.
  if (fireEvent.mouseDown(element, { button: 0 })) element.focus();
  fireEvent.pointerUp(element, { button: 0, pointerType: "mouse" });
  fireEvent.mouseUp(element, { button: 0 });
  fireEvent.click(element, { button: 0 });
};

const check = (name: RegExp | string): HTMLElement =>
  screen.getByRole("checkbox", { name });

const sheet = (): HTMLElement => screen.getByRole("dialog");

/** Opens a tab from the bar. */
const openTab = async (name: "Filter" | "Group" | "Sort"): Promise<void> => {
  press(new RegExp(`^${name}`, "u"));
  await waitFor(() => {
    expect(sheet().contains(document.activeElement)).toBe(true);
  });
};

const escape = (): void => {
  fireEvent.keyDown(document.activeElement ?? document.body, {
    key: "Escape",
  });
};

const closed = async (): Promise<void> => {
  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
  });
};

const openOr = async (): Promise<void> => {
  await openTab("Filter");
  fireEvent.click(
    within(screen.getByRole("list", { name: "Picked" })).getByRole("button", {
      name: "shape",
    }),
  );
  fireEvent.click(screen.getByRole("menuitem", { name: "Or…" }));
};
const PLAIN: QueryState = {
  ...EMPTY,
  filtering: {
    rules: [{ field: "shape", operator: "IS", values: ["round"] }],
  },
};

/** The sheet editing the "or" of the red filter. */
async function toScope(
  query: QueryState = PICKED,
): Promise<ReturnType<typeof show>> {
  const shown = show({ query });
  await openTab("Filter");
  press("color: red");

  return shown;
}

const alone = (): void => {
  expect(screen.queryByText("Matches any of these")).toBeNull();
};

/** Chooses an action from a facet's name. */
const choose = (name: string, action: string): void => {
  press(name);
  fireEvent.click(screen.getByRole("menuitem", { name: action }));
};

// 🧪 Tests

describe(QuerySheet, () => {
  beforeEach(() => {
    cleanup();
  });

  describe("bar", () => {
    it("counts filters with an or as one, groups and sorts", () => {
      show({ query: PICKED });

      expect(button(/^Group/u).textContent).toBe("Group2");
      expect(button(/^Filter/u).textContent).toBe("Filter2");
      expect(button(/^Sort/u).textContent).toBe("Sort1");
      expect(button("All options")).toBeDefined();
    });

    it("applies its class name and floats at the bottom with room beneath", () => {
      show({ className: "mine" });

      const bar = screen.getByTestId("query-sheet-bar");

      expect(screen.getByTestId("query-sheet").className).toContain("mine");
      expect(bar.className).toContain("fixed");
      expect(screen.getByTestId("query-sheet-room")).toBeDefined();
    });

    it("floats on a wide screen too, with every strip in place of the ellipsis", () => {
      show({ isPhone: false });

      expect(screen.getByTestId("query-sheet-bar").className).toContain(
        "fixed",
      );
      expect(screen.getByTestId("query-sheet-room")).toBeDefined();
      expect(button(/^Select/u)).toBeDefined();
      expect(screen.queryByRole("button", { name: "All options" })).toBeNull();
    });
  });

  describe("opening and closing", () => {
    it("takes the focus in, and Escape hands it back to the button", async () => {
      show();
      await openTab("Sort");

      expect(button(/^Sort/u).getAttribute("aria-expanded")).toBeDefined();

      escape();
      await closed();
      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe("Sort");
      });
    });

    it("closes by its last button, in the caller's words", async () => {
      show({ closeLabel: "Show 12 results" });
      await openTab("Group");
      press("Show 12 results");

      await closed();

      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("leaves its height to the drawer, as tall as its content up to a limit", async () => {
      show();
      await openTab("Group");

      const heights = sheet().className.match(
        /\[--drawer-content-(?:max-)?height:[^\]]+\]/gu,
      );

      expect(heights).toStrictEqual([
        "[--drawer-content-height:var(--drawer-height,auto)]",
        "[--drawer-content-max-height:calc(100dvh-6rem)]",
        // Only for a drawer with snap points.
        "[--drawer-content-height:100dvh]",
      ]);
    });

    it("switches tabs without closing", async () => {
      show();
      await openTab("Group");

      fireEvent.click(within(sheet()).getByRole("button", { name: /^Sort/u }));

      expect(
        within(sheet())
          .getByRole("button", { name: /^Sort/u })
          .getAttribute("aria-pressed"),
      ).toBe("true");
      expect(screen.getByRole("combobox").getAttribute("placeholder")).toBe(
        "Sort by…",
      );
    });

    it("closes on a press in the page, which a wide screen leaves usable", async () => {
      show({ isPhone: false });
      await openTab("Group");

      const box = screen.getByLabelText<HTMLInputElement>("Page box");

      expect(box.closest('[aria-hidden="true"], [inert]')).toBeNull();

      pressFully(box);
      await closed();

      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("switches from the bar without closing", async () => {
      show({ isPhone: false });
      await openTab("Group");
      pressFully(
        within(screen.getByTestId("query-sheet-bar")).getByRole("button", {
          name: /^Sort/u,
        }),
      );

      expect(screen.getByRole("combobox").getAttribute("placeholder")).toBe(
        "Sort by…",
      );
    });

    it("keeps the focus in the sheet through a press on the bar", async () => {
      show({ isPhone: false });
      await openTab("Group");
      const sort = within(screen.getByTestId("query-sheet-bar")).getByRole(
        "button",
        { name: /^Sort/u },
      );

      expect(fireEvent.mouseDown(sort)).toBe(false);
    });

    it("closes once Tab leaves it for the page", async () => {
      show({ isPhone: false });
      await openTab("Group");
      const guards = document.querySelectorAll<HTMLElement>(
        "[data-base-ui-focus-guard]",
      );
      within(sheet()).getByRole("button", { name: "Close" }).focus();
      act(() => {
        [...guards].at(-1)?.focus();
      });
      await closed();

      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("closes on an Escape typed on the bar", async () => {
      show({ isPhone: false });
      await openTab("Group");
      within(screen.getByTestId("query-sheet-bar"))
        .getByRole("button", { name: /^Sort/u })
        .focus();
      escape();
      await closed();

      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("offers no way back to a list that no button opens", async () => {
      show({ isPhone: false });
      await openTab("Group");

      expect(screen.queryByTestId("sheet-back")).toBeNull();
    });

    it("stays open through an Escape typed in the page", async () => {
      show({ isPhone: false });
      await openTab("Group");
      const box = screen.getByLabelText("Page box");
      box.focus();
      fireEvent.keyDown(box, { key: "Escape" });

      expect(sheet()).toBeDefined();

      within(sheet()).getByRole("combobox").focus();
      escape();
      await closed();

      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("closes by its own button pressed again", async () => {
      show({ isPhone: false });
      await openTab("Group");
      pressFully(
        within(screen.getByTestId("query-sheet-bar")).getByRole("button", {
          name: /^Group/u,
        }),
      );

      await closed();

      expect(screen.queryByRole("dialog")).toBeNull();
    });
  });

  describe("what is picked", () => {
    it("lists groups in order and moves one down from its name", async () => {
      const { last } = show({ query: PICKED });
      await openTab("Group");
      const picked = screen.getByRole("list", { name: "Picked" });

      expect(
        within(picked)
          .getAllByRole("listitem")
          .map((item) => item.textContent),
      ).toStrictEqual(["1color", "2shape"]);

      fireEvent.click(within(picked).getByRole("button", { name: "color" }));
      fireEvent.click(screen.getByRole("menuitem", { name: "Move down" }));

      expect(last()?.grouping?.facets).toStrictEqual(["shape", "color"]);
    });

    it("says which way a sort goes", async () => {
      show({ query: PICKED });
      await openTab("Sort");

      expect(
        screen.getByRole("list", { name: "Picked" }).textContent,
      ).toContain("descending");
    });

    it("draws the parts of an or together, the word joining each filter", async () => {
      show({ query: PICKED });
      await openTab("Filter");

      const items = within(screen.getByRole("list", { name: "Picked" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent);

      expect(items).toStrictEqual([
        ["status", "is any of", "open"].join(""),
        [
          "and",
          "shape",
          "is any of",
          "round",
          "or",
          "color",
          "is any of",
          "red",
        ].join(""),
      ]);
    });

    it("goes to an attribute below from its values, and opens it", async () => {
      show({ query: PICKED });
      await openTab("Filter");

      fireEvent.click(
        within(screen.getByRole("list", { name: "Picked" })).getByRole(
          "button",
          {
            name: "status: open",
          },
        ),
      );

      const row = button(/^status, /u);
      expect(row.getAttribute("aria-expanded")).toBe("true");
      await waitFor(() => {
        expect(document.activeElement).toBe(row);
      });
      expect(check(/^open/u).getAttribute("aria-checked")).toBe("true");
    });

    it("keeps the focus in the sheet when a facet is removed", async () => {
      show({ query: PICKED });
      await openTab("Group");
      fireEvent.click(
        within(screen.getByRole("list", { name: "Picked" })).getByRole(
          "button",
          { name: "color" },
        ),
      );
      fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe("shape");
      });
    });
  });

  describe("attributes", () => {
    it("lists every attribute under its root's heading, with a box on each", async () => {
      const { last } = show();
      await openTab("Group");

      expect(
        screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
      ).toStrictEqual(["look", "origin", "record"]);

      fireEvent.click(check("All of look"));

      expect(last()?.grouping?.facets).toStrictEqual(["look"]);

      fireEvent.click(check(/^place/u));

      expect(last()?.grouping?.facets).toStrictEqual(["look", "place"]);
    });

    it("opens an attribute's values as chips, each ticked in place", async () => {
      const onOpen = vi.fn<(slug: string) => void>();
      const { last } = show({ onOpen });
      await openTab("Filter");
      press(/^color, /u);

      expect(onOpen).toHaveBeenCalledWith("color");

      fireEvent.click(check("red 7"));

      expect(last()?.filtering?.rules).toStrictEqual([
        { field: "color", operator: "IS", values: ["red"] },
      ]);
      expect(check("All of color").getAttribute("aria-checked")).toBe("mixed");
      expect(screen.getByText("A warm one")).toBeDefined();
      expect(
        screen.getByRole("link", { name: "Learn more about red" }),
      ).toBeDefined();
      expect(check(/^black/u).getAttribute("aria-disabled")).toBe("true");
      expect(screen.getByTestId("query-sheet-chips").className).toContain(
        "flex-wrap",
      );
    });

    it("opens a typed attribute's inputs in place", async () => {
      const { last } = show();
      await openTab("Filter");
      press(/^weight, /u);
      fireEvent.change(screen.getByLabelText("From"), {
        target: { value: "3" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Apply" }));

      expect(last()?.filtering?.rules).toStrictEqual([
        { field: "weight", operator: "BETWEEN", values: ["3", ""] },
      ]);
    });

    it("goes to a root's heading from its shortcut", async () => {
      show();
      await openTab("Filter");
      press("Go to record");

      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe("record");
      });
    });

    it("says why a limit blocks a row, and tries nothing", async () => {
      const { onChange } = show({
        limits: { sortingFacets: 1 },
        query: PICKED,
      });
      await openTab("Sort");

      const row = check(/^color/u);
      fireEvent.click(row);

      expect(row.getAttribute("aria-disabled")).toBe("true");
      expect(row.textContent).toContain("Sorting limit reached");
      expect(onChange).not.toHaveBeenCalled();
    });

    it("says values are loading, and reads failed ones again", async () => {
      const onOpen = vi.fn<(slug: string) => void>();
      show({
        attributes: ATTRIBUTES.filter(
          ({ parents }) => parents[0]?.slug !== "color",
        ).filter(({ parents }) => parents[0]?.slug !== "shape"),
        failedAttributes: ["shape"],
        loadingAttributes: ["color"],
        onOpen,
      });
      await openTab("Filter");
      press(/^color, /u);

      expect(screen.getByText("Loading…")).toBeDefined();

      press(/^shape, /u);
      onOpen.mockClear();
      press("Could not load. Retry");

      expect(onOpen).toHaveBeenCalledWith("shape");
    });

    it("leaves a disabled attribute shut", async () => {
      show();
      await openTab("Filter");

      expect(button(/^texture/u).getAttribute("aria-disabled")).toBe("true");
      press(/^texture/u);
      expect(button(/^texture/u).getAttribute("aria-expanded")).toBe("false");
    });
  });

  describe("search", () => {
    it("ticks a match, and opens an attribute it finds", async () => {
      const { last } = show();
      await openTab("Filter");
      const search = screen.getByRole("combobox", { name: "Search" });
      fireEvent.change(search, { target: { value: "red" } });
      fireEvent.click(
        within(screen.getByRole("treeitem", { name: "red" })).getByTestId(
          "query-option-check",
        ),
      );

      expect(last()?.filtering?.rules[0]?.values).toStrictEqual(["red"]);

      fireEvent.change(search, { target: { value: "shape" } });
      fireEvent.click(screen.getByRole("treeitem", { name: "shape" }));

      expect(button(/^shape, /u).getAttribute("aria-expanded")).toBe("true");
      await waitFor(() => {
        expect(document.activeElement).toBe(button(/^shape, /u));
      });
    });
  });

  describe("date range", () => {
    it("is the first row of Filter, with its arrows, title and Today", async () => {
      const date = toDate();
      show({ date, query: PICKED });
      await openTab("Filter");

      const [first = document.body] = within(
        screen.getByRole("list", { name: "Picked" }),
      ).getAllByRole("listitem");

      expect(
        within(first)
          .getAllByRole("button")
          .map((b) => b.getAttribute("aria-label") ?? b.textContent),
      ).toStrictEqual(["Previous", "March 2026", "Next", "Today"]);

      press("Previous");
      press("Next");
      press("Today");

      expect(date.navigation.prev).toHaveBeenCalledTimes(1);
      expect(date.navigation.next).toHaveBeenCalledTimes(1);
      expect(date.navigation.today).toHaveBeenCalledTimes(1);
      expect(button(/^Filter/u).textContent).toBe("Filter2");
    });

    it("opens its picker in place, which Escape closes first", async () => {
      show({ date: toDate() });
      await openTab("Filter");
      press("March 2026");

      expect(screen.getByTestId("date-facet")).toBeDefined();
      expect(sheet().contains(screen.getByTestId("date-facet"))).toBe(true);

      screen.getByRole("button", { name: "March 2026" }).focus();
      escape();

      expect(screen.queryByTestId("date-facet")).toBeNull();
      expect(sheet()).toBeDefined();

      escape();
      await closed();
    });

    it("is drawn in no other tab", async () => {
      show({ date: toDate() });
      await openTab("Group");

      expect(screen.queryByRole("button", { name: "March 2026" })).toBeNull();
    });
  });

  describe("or", () => {
    it("edits that one filter and says so, then joins what is ticked", async () => {
      const { last } = show({ query: PLAIN });
      await openOr();

      expect(screen.getByText("Matches any of these")).toBeDefined();

      press(/^color, /u);
      fireEvent.click(check("red 7"));

      expect(last()?.filtering?.rules).toStrictEqual([
        { either: "or-1", field: "shape", operator: "IS", values: ["round"] },
        { either: "or-1", field: "color", operator: "IS", values: ["red"] },
      ]);

      press("All filters");

      expect(screen.queryByText("Matches any of these")).toBeNull();
      expect(last()?.filtering?.rules).toHaveLength(2);
    });

    it.each([
      ["All filters", () => press("All filters")],
      ["Escape", escape],
      ["closing", () => press("Close")],
      [
        "another tab",
        () =>
          fireEvent.click(
            within(sheet()).getByRole("button", { name: /^Sort/u }),
          ),
      ],
    ])("tidies a filter left alone on %s", async (_way, end) => {
      const { last } = show({ query: PLAIN });
      await openOr();

      expect(last()?.filtering?.rules[0]?.either).toBe("or-1");

      screen.getByRole("combobox").focus();
      end();

      expect(last()?.filtering?.rules).toStrictEqual(PLAIN.filtering?.rules);
    });

    it("reads the values of an attribute it goes to, whichever way", async () => {
      const onOpen = vi.fn<(slug: string) => void>();
      show({ onOpen, query: PLAIN });
      await openOr();

      expect(onOpen).toHaveBeenLastCalledWith("shape");

      press("All filters");
      onOpen.mockClear();
      press("shape: round");

      expect(onOpen).toHaveBeenCalledExactlyOnceWith("shape");

      onOpen.mockClear();
      fireEvent.change(screen.getByRole("combobox", { name: "Search" }), {
        target: { value: "color" },
      });
      fireEvent.click(screen.getByRole("treeitem", { name: "color" }));

      expect(onOpen).toHaveBeenCalledExactlyOnceWith("color");
    });

    it.each([
      ["two parts", PICKED, false],
      [
        "three parts",
        {
          ...PICKED,
          filtering: {
            rules: [
              ...(PICKED.filtering?.rules ?? []),
              { either: "or-1", field: "kind", operator: "IS", values: [] },
            ],
          },
        } satisfies QueryState,
        true,
      ],
    ])(
      "stays on an or of %s after a removal only while it is still one",
      async (_parts, query, isKept) => {
        show({ query });
        await openTab("Filter");
        press("color: red");
        press("shape");
        fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

        expect(screen.queryByText("Matches any of these") !== null).toBe(
          isKept,
        );
      },
    );

    it("scopes to an or when its values are pressed", async () => {
      show({ query: PICKED });
      await openTab("Filter");
      press("color: red");

      expect(screen.getByText("Matches any of these")).toBeDefined();
      expect(check("red 7").getAttribute("aria-checked")).toBe("true");
    });
  });

  describe("an or left by no rule", () => {
    it.each(["Only", "Remove"])(
      "ends the scope after %s, focusing the facet that stayed",
      async (action) => {
        await toScope();
        choose("shape", action);

        alone();
        await waitFor(() => {
          expect(document.activeElement?.textContent).toBe(
            action === "Only" ? "shape" : "color",
          );
        });
      },
    );

    it("ends the scope when every value in it is cleared", async () => {
      await toScope({
        ...EMPTY,
        filtering: {
          rules: [
            { either: "or-1", field: "color", operator: "IS", values: ["red"] },
          ],
        },
      });
      check("red 7").focus();
      fireEvent.click(check("red 7"));

      alone();
      expect(document.activeElement).toBe(check("red 7"));
    });

    it("ends the scope on a change from outside, keeping the focus in", async () => {
      const { set } = await toScope();
      button("shape").focus();
      set({
        ...PICKED,
        filtering: {
          rules: [{ field: "shape", operator: "IS", values: ["round"] }],
        },
      });

      alone();
      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe("shape");
      });
    });
  });

  describe("focus", () => {
    it("moves to the title when Today takes its button away", async () => {
      show({ date: toDate() });
      await openTab("Filter");
      button("Today").focus();
      press("Today");

      expect(document.activeElement).toBe(button("March 2026"));
    });

    it("moves to the search box from All filters", async () => {
      show({ query: PICKED });
      await openTab("Filter");
      press("color: red");
      button("All filters").focus();
      press("All filters");

      expect(document.activeElement).toBe(screen.getByRole("combobox"));
    });

    it("moves to the attribute's row from Retry", async () => {
      show({ failedAttributes: ["color"] });
      await openTab("Filter");
      press("color, values");
      button("Could not load. Retry").focus();
      press("Could not load. Retry");

      expect(document.activeElement).toBe(button("color, values"));
    });

    it.each([
      ["shape", "color"],
      ["color", "kind"],
      ["kind", "color"],
    ])(
      "goes from a removed %s to the facet drawn next, %s",
      async (from, to) => {
        // Drawn as shape or color, then kind, not in rule order.
        show({
          query: {
            ...EMPTY,
            filtering: {
              rules: [
                {
                  either: "a",
                  field: "shape",
                  operator: "IS",
                  values: ["round"],
                },
                { field: "kind", operator: "IS", values: ["solid"] },
                {
                  either: "a",
                  field: "color",
                  operator: "IS",
                  values: ["red"],
                },
              ],
            },
          },
        });
        await openTab("Filter");
        press(from);
        fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

        await waitFor(() => {
          expect(document.activeElement?.textContent).toBe(to);
        });
      },
    );

    it("goes to the next part after a removal inside a scope", async () => {
      show({
        query: {
          ...EMPTY,
          filtering: {
            rules: ["shape", "color", "kind"].map((field) => ({
              either: "a",
              field,
              operator: "IS",
              values: [],
            })),
          },
        },
      });
      await openTab("Filter");
      press("color: value");
      press("color");
      fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));

      await waitFor(() => {
        expect(document.activeElement?.textContent).toBe("kind");
      });
      expect(screen.getByText("Matches any of these")).toBeDefined();
    });
  });

  describe("names", () => {
    it("names each attribute's chips, operator and values apart", async () => {
      show({ query: PICKED });
      await openTab("Filter");
      press("color, values");
      press("finish, values");

      expect(
        within(screen.getByRole("group", { name: "color" })).getByRole(
          "checkbox",
          {
            name: "gold",
          },
        ),
      ).toBeDefined();
      expect(
        within(screen.getByRole("group", { name: "finish" })).getByRole(
          "checkbox",
          {
            name: "gold",
          },
        ),
      ).toBeDefined();
      expect(button("color: is any of")).toBeDefined();
      expect(button("color: red")).toBeDefined();
    });

    it("describes a blocked box by why, and names a heading by itself", async () => {
      show({ limits: { sortingFacets: 1 }, query: PICKED });
      await openTab("Sort");
      const box = check("All of look");
      const described = box.getAttribute("aria-describedby") ?? "";

      expect(
        document.querySelector(`[id="${described}"]`)?.textContent,
      ).toContain("Sorting limit reached");
      expect(screen.getByRole("heading", { name: "look" })).toBeDefined();
    });
  });

  describe("date title", () => {
    it("breaks only between its two dates", async () => {
      const date = toDate();
      date.navigation.title = "2026-03-01 to 2026-03-31";
      show({ date });
      await openTab("Filter");

      expect(
        [...button("2026-03-01 to 2026-03-31").querySelectorAll("span")].map(
          (part) => [part.textContent, part.className],
        ),
      ).toStrictEqual([
        ["2026-03-01 to", "whitespace-nowrap"],
        ["2026-03-31", "whitespace-nowrap"],
      ]);
    });
  });

  describe("the rest", () => {
    const entries = [
      {
        label: "View",
        render: () => createElement("p", null, "Every view"),
        strip: "view" as const,
        value: "Signs",
      },
      { label: "Layout", render: () => null, strip: "layout" as const },
      {
        keepsPage: true,
        label: "Sky",
        render: () => createElement("p", null, "Every star"),
      },
    ];

    it("lists every strip behind the ellipsis and draws the one picked", () => {
      show({ entries });
      press("All options");

      expect(button(/^View/u).textContent).toBe("ViewSigns");

      press(/^View/u);

      expect(screen.getByText("Every view")).toBeDefined();

      press("All options");

      expect(button(/^Layout/u)).toBeDefined();
    });

    it("lists the attribute strips too, in a phone's order, and comes back to them", () => {
      show({ entries, query: PICKED });
      press("All options");

      expect(
        within(screen.getByTestId("sheet-list"))
          .getAllByRole("button")
          .map((row) => row.textContent),
      ).toStrictEqual([
        "Sky",
        "Filter2 picked",
        "Sort1 picked",
        "Group2 picked",
        "SelectDefault",
        "ViewSigns",
        "Layout",
      ]);

      fireEvent.click(
        within(screen.getByTestId("sheet-list")).getByRole("button", {
          name: /^Filter/u,
        }),
      );

      expect(screen.getByRole("list", { name: "Picked" })).toBeDefined();

      press("All options");

      expect(document.activeElement?.textContent).toBe("Filter2 picked");
    });

    it("picks what a page selects as it does the other strips' attributes", () => {
      const attributes = ATTRIBUTES.map((attribute) => ({
        ...attribute,
        isSelectable: ["red", "round", "shape"].includes(attribute.slug),
      }));
      const { last } = show({ attributes, query: PICKED });
      press("All options");
      fireEvent.click(
        within(screen.getByTestId("sheet-list")).getByRole("button", {
          name: /^Select/u,
        }),
      );

      fireEvent.click(check("shape"));

      expect(last()?.selecting?.attributes).toStrictEqual(["shape"]);

      // It holds a value too, so its name opens it.
      press("shape, values");
      fireEvent.click(check("round"));

      expect(last()?.selecting?.attributes).toStrictEqual(["shape", "round"]);

      fireEvent.click(check("All of color"));

      expect(last()?.selecting?.attributes).toStrictEqual([
        "shape",
        "round",
        "red",
      ]);
    });

    it("opens an entry from its own button, and closes it there again", async () => {
      show({ entries });
      press("View");

      expect(screen.getByText("Every view")).toBeDefined();

      press("Close");
      await closed();
    });

    it("leaves the page in use beside an entry that asks for it", async () => {
      show({ entries });
      press("Sky");

      const box = screen.getByLabelText<HTMLInputElement>("Page box");
      pressFully(box);

      expect(screen.getByText("Every star")).toBeDefined();
      expect(box.closest('[aria-hidden="true"], [inert]')).toBeNull();

      press("Close");
      await closed();
    });

    it("closes an entry on Escape where there is no list", async () => {
      show({ entries, isPhone: false });
      press("View");
      screen.getByRole("dialog").focus();
      escape();

      await closed();

      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("goes back to the list on Escape before closing", async () => {
      show({ entries });
      press("All options");
      press(/^View/u);
      button("All options").focus();
      escape();

      expect(button(/^Layout/u)).toBeDefined();

      escape();
      await closed();
    });
  });

  describe("what a page hides or adds", () => {
    it("draws the buttons of the strips offered alone", () => {
      show({ strips: ["filter"] });

      expect(screen.queryByRole("button", { name: /^Group/u })).toBeNull();
      expect(screen.queryByRole("button", { name: /^Sort/u })).toBeNull();
      expect(button(/^Filter/u)).toBeDefined();
    });

    it("lists the facets a page sets itself, locked, around the picks", async () => {
      show({
        locked: {
          after: [{ key: "b", label: "Later", lockedReason: "Set below" }],
          before: [{ key: "a", label: "First", lockedReason: "Set above" }],
        },
        query: PICKED,
      });
      await openTab("Group");
      const listed = screen.getByRole("list", { name: "Picked" });

      expect(
        within(listed)
          .getAllByRole("listitem")
          .map((item) => item.textContent),
      ).toStrictEqual([
        "FirstSet above",
        expect.stringContaining("color"),
        expect.stringContaining("shape"),
        "LaterSet below",
      ]);
    });

    it("draws the icon of a picked attribute", async () => {
      show({
        query: PICKED,
        toIcon: ({ slug }) => createElement("i", { "data-testid": slug }),
      });
      await openTab("Group");

      expect(
        within(screen.getByRole("list", { name: "Picked" })).getByTestId(
          "color",
        ),
      ).toBeDefined();
    });
  });
});
