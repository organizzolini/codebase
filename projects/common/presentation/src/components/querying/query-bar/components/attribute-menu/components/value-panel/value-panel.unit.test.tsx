import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { createElement, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { readQuery } from "../../../../../query-link/query-link.utilities";
import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";
import { useAttributeIndex } from "../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { ValuePanel } from "./value-panel";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type { Attribute } from "../../attribute-menu.types";
import type { ValuePanelProperties } from "./value-panel";

const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

// 🔐 Private Constants

const EMPTY: QueryState = { display: [], layout: "table" };

const toAttribute = (facts: Partial<Attribute>): Attribute => ({
  ...BARE_ATTRIBUTE,
  name: "Size",
  slug: "size",
  valueType: "NUMBER",
  ...facts,
});

// 🌎 Test Helpers

/** The panel over a query it can change, and the rules it last wrote. */
function open(
  facts: Partial<Attribute>,
  options: Partial<ValuePanelProperties> = {},
  values: readonly Attribute[] = [],
): () => unknown {
  const attribute = toAttribute(facts);
  // The root it may be under, and the values it lists.
  const index = indexAttributes([attribute, ...values]);
  const onChange = vi.fn<(query: QueryState) => void>();

  function Harness(): React.ReactNode {
    const [query, setQuery] = useState(options.query ?? EMPTY);

    return createElement(ValuePanel, {
      ...options,
      attribute,
      index,
      onChange: (next: QueryState) => {
        onChange(next);
        setQuery(next);
      },
      query,
    });
  }

  render(createElement(Harness));

  return () => onChange.mock.lastCall?.[0].filtering?.rules;
}

const heading = (name: RegExp): HTMLElement =>
  screen.getByRole("button", { name });
const tick = (name: string): void => {
  fireEvent.click(screen.getByRole("treeitem", { name }));
};
const choose = (value: string): void => {
  fireEvent.change(screen.getByRole("combobox", { name: "Comparison" }), {
    target: { value },
  });
};

const type = (label: string, value: string): void => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

const apply = (): void => {
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
};

/** The rules a link holding these gives back. */
const linked = (rules: unknown): unknown =>
  readQuery(
    { filtering: { rules: structuredClone(rules) } },
    { layout: "table", layouts: ["table"] },
  ).filtering?.rules;

const LISTED = { operators: ["BETWEEN", "ANY"] };

const isChecked = (name: RegExp): null | string =>
  screen.getByRole("treeitem", { name }).getAttribute("aria-checked");
const held = (): string =>
  screen.getByLabelText<HTMLInputElement>("Value").value;

const offered = (): string[] =>
  screen.getAllByRole("option").map((option) => option.textContent);

describe(ValuePanel, () => {
  beforeEach(() => {
    cleanup();
  });

  it("offers the comparisons its operators allow, both ends of a between", () => {
    const rules = open({ operators: ["BETWEEN", "AT_LEAST"] });

    expect(offered()).toStrictEqual([
      "is between",
      "is not between",
      "is at least",
    ]);

    type("From", "9");
    type("To", "2");

    expect(screen.getByRole("alert").textContent).toBe(
      "From must be no greater than To.",
    );

    type("To", "12");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", operator: "BETWEEN", values: ["9", "12"] },
    ]);

    choose("AT_LEAST");
    type("Value", "3");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", operator: "AT_LEAST", values: ["3"] },
    ]);

    type("Value", "");
    apply();

    expect(rules()).toStrictEqual([]);
  });

  it("writes a typed number as the API reads it, a blank as blank", () => {
    const rules = open({ operators: ["BETWEEN"] });

    type("From", ".5");
    type("To", "1E3");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", operator: "BETWEEN", values: ["0.5", "1000"] },
    ]);

    type("From", "-0.1");
    type("To", "9007199254740993");
    apply();

    expect(rules()).toStrictEqual([
      {
        field: "size",
        operator: "BETWEEN",
        values: ["-0.1", "9007199254740993"],
      },
    ]);

    type("From", "");
    type("To", "1E3");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", operator: "BETWEEN", values: ["", "1000"] },
    ]);
  });

  it("compares a duration as a number, in its either", () => {
    const rules = open({ valueType: "DURATION" }, { either: "a" });

    type("From", "1");
    type("To", "2");
    apply();

    expect(rules()).toStrictEqual([
      { either: "a", field: "size", operator: "BETWEEN", values: ["1", "2"] },
    ]);
  });

  it("writes text, negated or not", () => {
    const rules = open({ operators: ["CONTAINS", "IS"], valueType: "TEXT" });

    expect(offered()).toStrictEqual(["is", "contains", "does not contain"]);

    choose("not:CONTAINS");
    type("Size value", "ab");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", negated: true, operator: "CONTAINS", values: ["ab"] },
    ]);

    type("Size value", " ");
    apply();

    expect(rules()).toStrictEqual([]);
  });

  it("keeps a required filter when emptied", () => {
    const rule = { field: "size", operator: "IS" as const, values: ["a"] };
    const rules = open(
      { isFilteringRequired: true, valueType: "TEXT" },
      { query: { ...EMPTY, filtering: { rules: [rule] } } },
    );

    type("Size value", "");
    apply();

    expect(rules()).toBeUndefined();
  });

  it("picks days with the date picker, and clears them", () => {
    const rules = open(
      { operators: ["BETWEEN"], valueType: "DATE" },
      {
        query: {
          ...EMPTY,
          filtering: {
            rules: [
              {
                field: "size",
                operator: "BETWEEN",
                values: ["2026-11-03", "2026-11-03"],
              },
            ],
          },
        },
        timeZone: "UTC",
      },
    );

    fireEvent.click(
      screen.getByRole("button", { name: /November 9th, 2026/u }),
    );

    expect(rules()).toStrictEqual([
      {
        field: "size",
        operator: "BETWEEN",
        values: ["2026-11-09", "2026-11-09"],
      },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(rules()).toStrictEqual([]);
  });

  it("words every number comparison, negatives by negation", () => {
    const rules = open({
      operators: [
        "AT_MOST",
        "LESS_THAN",
        "AT_LEAST",
        "GREATER_THAN",
        "BETWEEN",
        "IS",
        "EQ",
        "NOT_BETWEEN",
      ],
    });

    expect(offered()).toStrictEqual([
      "is",
      "is not",
      "is between",
      "is not between",
      "is more than",
      "is at least",
      "is less than",
      "is at most",
    ]);

    choose("not:IS");
    type("Value", "4");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", negated: true, operator: "IS", values: ["4"] },
    ]);
  });

  it.each([
    ["DATE" as const, ["IS"]],
    ["NUMBER" as const, ["EQ"]],
    ["TEXT" as const, ["BETWEEN"]],
    ["NUMBER" as const, []],
  ])("draws no input for %s with %o", (valueType, operators) => {
    open({ operators, valueType });

    expect(
      screen.getByText("No comparison is offered for Size."),
    ).toBeInstanceOf(HTMLElement);
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("never writes a comparison the attribute does not list", () => {
    const rule = { field: "size", operator: "IS" as const, values: ["5"] };
    const rules = open(
      { operators: ["AT_LEAST"] },
      { query: { ...EMPTY, filtering: { rules: [rule] } } },
    );

    expect(offered()).toStrictEqual(["is at least"]);

    apply();

    expect(rules()).toStrictEqual([{ ...rule, operator: "AT_LEAST" }]);
  });

  it("applies a between with either end open, and edits it", () => {
    const rules = open({ operators: ["BETWEEN"] });

    type("From", "5");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", operator: "BETWEEN", values: ["5", ""] },
    ]);

    type("From", "");
    type("To", "9");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", operator: "BETWEEN", values: ["", "9"] },
    ]);
  });

  it.each([
    ["BETWEEN", undefined],
    ["not:BETWEEN", undefined],
    ["BETWEEN", "a"],
  ])("writes days a link keeps, as %s in %s", (choice, either) => {
    const onChange = vi.fn<(query: QueryState) => void>();
    render(
      createElement(ValuePanel, {
        attribute: toAttribute({ valueType: "DATE" }),
        either,
        index: indexAttributes([toAttribute({ valueType: "DATE" })]),
        onChange,
        query: {
          ...EMPTY,
          filtering: {
            rules: [
              {
                ...(either === undefined ? {} : { either }),
                field: "size",
                operator: "BETWEEN",
                values: ["2026-11-03", ""],
              },
            ],
          },
        },
        timeZone: "UTC",
      }),
    );

    choose(choice);
    fireEvent.click(
      screen.getByRole("button", { name: /November 9th, 2026/u }),
    );
    const written = onChange.mock.lastCall?.[0].filtering;

    expect(written?.rules[0]?.values).toStrictEqual([
      "2026-11-09",
      "2026-11-09",
    ]);
    expect(written?.rules[0]?.negated).toBe(
      choice.startsWith("not:") ? true : undefined,
    );
    expect(
      readQuery(
        { filtering: structuredClone(written) },
        { layout: "table", layouts: ["table"] },
      ).filtering,
    ).toStrictEqual(written);
  });

  it.each([
    ["NUMBER" as const, "BETWEEN"],
    ["TEXT" as const, "IS"],
  ])("leaves the query alone for no %s typed", (valueType, operator) => {
    const onChange = vi.fn<(query: QueryState) => void>();
    render(
      createElement(ValuePanel, {
        attribute: toAttribute({ operators: [operator], valueType }),
        index: indexAttributes([toAttribute({ valueType })]),
        onChange,
        query: EMPTY,
      }),
    );

    apply();

    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ["TEXT" as const, "IS" as const, ["a"], "Size value"],
    ["NUMBER" as const, "IS" as const, ["7"], "Value"],
  ])(
    "says a required %s filter stays, and puts it back",
    (valueType, operator, values, label) => {
      const rule = { field: "size", operator, values };
      open(
        { isFilteringRequired: true, operators: [operator], valueType },
        { query: { ...EMPTY, filtering: { rules: [rule] } } },
      );
      const button = screen.getByRole("button", { name: "Apply" });

      type(label, "");
      button.focus();
      apply();

      expect(screen.getByRole("alert").textContent).toBe("Size is required.");
      expect(screen.getByLabelText<HTMLInputElement>(label).value).toBe(
        values[0],
      );
      expect(document.activeElement).toBe(button);

      type(label, "8");
      apply();

      expect(screen.queryByRole("alert")).toBeNull();
    },
  );

  it.each([
    ["TEXT" as const, "IS", "Size value"],
    ["NUMBER" as const, "IS", "Value"],
  ])("keeps the focus on an applied %s", (valueType, operator, label) => {
    open({ operators: [operator], valueType });
    const button = screen.getByRole("button", { name: "Apply" });

    type(label, "3");
    button.focus();
    apply();

    expect(document.activeElement).toBe(button);
  });

  it("starts over from a value changed elsewhere", () => {
    const attribute = toAttribute({ operators: ["IS"] });
    const properties = (value: string): ValuePanelProperties => ({
      attribute,
      index: indexAttributes([attribute]),
      onChange: vi.fn<(query: QueryState) => void>(),
      query: {
        ...EMPTY,
        filtering: {
          rules: [{ field: "size", operator: "IS", values: [value] }],
        },
      },
    });
    const view = render(createElement(ValuePanel, properties("1")));

    view.rerender(createElement(ValuePanel, properties("2")));

    expect(screen.getByLabelText<HTMLInputElement>("Value").value).toBe("2");
  });

  it("refuses a value a full filter has no room for", () => {
    open({ operators: ["AT_LEAST"] }, { limits: { filterNodes: 1 } });

    expect(screen.getByText("Filter limit reached: 1 parts.")).toBeInstanceOf(
      HTMLElement,
    );
    expect(
      screen.getByRole("button", { name: "Apply" }).hasAttribute("disabled"),
    ).toBe(true);
  });

  it.each([
    ["ANY", false],
    ["not:ANY", true],
  ])("applies %s with no input, and a link keeps it", (value, negated) => {
    const rules = open(LISTED);

    expect(offered()).toStrictEqual([
      "is between",
      "is not between",
      "any value",
      "no value",
    ]);

    choose(value);

    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("spinbutton")).toBeNull();

    apply();

    const written = [
      {
        field: "size",
        ...(negated ? { negated } : {}),
        operator: "ANY",
        values: [],
      },
    ];

    expect(rules()).toStrictEqual(written);
    expect(linked(rules())).toStrictEqual(written);
  });

  it("offers every comparison while any value, and typing replaces it", () => {
    const rules = open(LISTED, {
      query: {
        ...EMPTY,
        filtering: {
          rules: [{ field: "size", operator: "ANY", values: [] }],
        },
      },
    });

    expect(offered()).toStrictEqual([
      "is between",
      "is not between",
      "any value",
      "no value",
    ]);

    choose("BETWEEN");
    apply();

    // Nothing typed yet, so any value stands.
    expect(rules()).toBeUndefined();

    type("From", "3");
    apply();

    expect(rules()).toStrictEqual([
      { field: "size", operator: "BETWEEN", values: ["3", ""] },
    ]);
  });

  it.each(["TEXT" as const, "DATE" as const])(
    "offers both for a %s attribute that lists ANY",
    (valueType) => {
      open({ operators: ["IS", "BETWEEN", "ANY"], valueType });

      expect(offered().slice(-2)).toStrictEqual(["any value", "no value"]);
    },
  );

  it.each([
    ["AT_MOST", "9"],
    ["LESS_THAN", "9"],
    ["AT_LEAST", "5"],
    ["GREATER_THAN", "5"],
  ])("switches a between to %s with that end in the box", (operator, end) => {
    open(
      { operators: ["BETWEEN", operator] },
      {
        query: {
          ...EMPTY,
          filtering: {
            rules: [{ field: "size", operator: "BETWEEN", values: ["5", "9"] }],
          },
        },
      },
    );

    choose(operator);

    expect(screen.getByLabelText<HTMLInputElement>("Value").value).toBe(end);
  });

  it("switches an upper bound to a between with it as the far end", () => {
    open(
      { operators: ["BETWEEN", "AT_MOST"] },
      {
        query: {
          ...EMPTY,
          filtering: {
            rules: [{ field: "size", operator: "AT_MOST", values: ["5"] }],
          },
        },
      },
    );

    choose("BETWEEN");

    expect(screen.getByLabelText<HTMLInputElement>("From").value).toBe("");
    expect(screen.getByLabelText<HTMLInputElement>("To").value).toBe("5");
  });

  it("only says why where a new date filter would pass the limit", () => {
    const rules = open({ valueType: "DATE" }, { limits: { filterNodes: 1 } });

    expect(screen.getByText("Filter limit reached: 1 parts.")).toBeDefined();
    expect(screen.queryByTestId("date-picker")).toBeNull();
    expect(rules()).toBeUndefined();
  });

  describe("a number's ready-made ranges", () => {
    const STEPPED: Partial<Attribute> = {
      groupingSteps: [
        {
          buckets: [
            { name: "0–9", slug: "0" },
            { name: "10–19", slug: "10" },
          ],
          name: "By ten",
          slug: "size-by-ten",
        },
        { name: "Plain", slug: "size-plain" },
        {
          buckets: [{ name: "0–99", slug: "0" }],
          name: "By hundred",
          slug: "size-by-hundred",
        },
      ],
    };
    it("lists each step that has buckets under the inputs, the first open", () => {
      open(STEPPED);

      expect(heading(/^By ten/u).getAttribute("aria-expanded")).toBe("true");
      expect(heading(/^By hundred/u).getAttribute("aria-expanded")).toBe(
        "false",
      );
      expect(screen.queryByRole("button", { name: /Plain/u })).toBeNull();
      expect(screen.getAllByRole("treeitem")).toHaveLength(2);

      fireEvent.click(heading(/^By hundred/u));

      expect(screen.getAllByRole("treeitem")).toHaveLength(3);

      fireEvent.click(heading(/^By ten/u));

      expect(screen.getAllByRole("treeitem")).toHaveLength(1);
    });

    it("writes one rule in the set's order, gone with its last tick", () => {
      const rules = open(STEPPED);

      tick("10–19");
      tick("0–9");

      expect(rules()).toStrictEqual([
        { field: "size-by-ten", operator: "IS", values: ["0", "10"] },
      ]);
      expect(heading(/^By ten/u).textContent).toContain("2 picked");

      tick("0–9");
      tick("10–19");

      expect(rules()).toStrictEqual([]);
    });

    it("keeps a typed filter beside the ranges, and writes to its own or", () => {
      const rules = open(STEPPED, {
        either: "or-1",
        query: {
          ...EMPTY,
          filtering: {
            rules: [
              {
                either: "or-1",
                field: "size",
                operator: "AT_LEAST",
                values: ["3"],
              },
            ],
          },
        },
      });

      tick("10–19");

      expect(rules()).toStrictEqual([
        { either: "or-1", field: "size", operator: "AT_LEAST", values: ["3"] },
        {
          either: "or-1",
          field: "size-by-ten",
          operator: "IS",
          values: ["10"],
        },
      ]);
    });

    it("opens a set with picks, and keeps its filter's negation", () => {
      const rules = open(STEPPED, {
        query: {
          ...EMPTY,
          filtering: {
            rules: [
              {
                field: "size-by-hundred",
                negated: true,
                operator: "IS",
                values: ["0"],
              },
              { field: "size-by-ten", operator: "IS", values: [] },
            ],
          },
        },
      });

      expect(heading(/^By hundred/u).getAttribute("aria-expanded")).toBe(
        "true",
      );
      expect(heading(/^By ten/u).getAttribute("aria-expanded")).toBe("false");
      expect(
        screen
          .getByRole("treeitem", { name: "0–99" })
          .getAttribute("aria-checked"),
      ).toBe("true");

      fireEvent.click(heading(/^By ten/u));
      tick("0–9");

      expect(rules()).toStrictEqual([
        {
          field: "size-by-hundred",
          negated: true,
          operator: "IS",
          values: ["0"],
        },
        { field: "size-by-ten", operator: "IS", values: ["0"] },
      ]);
    });

    it("blocks a tick the filter has no room for, saying why", () => {
      const rules = open(STEPPED, {
        limits: { filterNodes: 1 },
        query: {
          ...EMPTY,
          filtering: {
            rules: [{ field: "size", operator: "AT_LEAST", values: ["3"] }],
          },
        },
      });
      const row = screen.getByRole("treeitem", { name: "0–9" });

      fireEvent.click(row);

      expect(row.getAttribute("aria-disabled")).toBe("true");
      expect(row.textContent).toContain("Filter limit reached");
      expect(rules()).toBeUndefined();
    });

    it("needs no button to open the only set", () => {
      open({
        groupingSteps: [
          {
            buckets: [{ name: "0–9", slug: "0" }],
            name: "By ten",
            slug: "size-by-ten",
          },
        ],
      });

      expect(screen.queryByRole("button", { name: /By ten/u })).toBeNull();
      expect(screen.getByRole("tree", { name: "By ten" })).toBeDefined();
    });
  });

  describe("an attribute that lists values of its own", () => {
    const toValue = (
      slug: string,
      name: string,
      order: number,
      count?: number,
    ): Attribute =>
      toAttribute({
        count,
        isFilterable: true,
        name,
        parents: [{ order, slug: "size" }],
        slug,
        valueType: null,
      });
    // A value is ticked as the menu's: two below a root.
    const ROOT = toAttribute({ name: "Look", slug: "look", valueType: null });
    const VALUES = [
      ROOT,
      toValue("size-huge", "Huge", 2),
      toValue("size-tiny", "Tiny", 1, 1200),
    ];
    const SIZE: Partial<Attribute> = {
      groupingSteps: [
        {
          buckets: [{ name: "0–9", slug: "0" }],
          name: "By ten",
          slug: "size-by-ten",
        },
      ],
      isFilterable: true,
      operators: ["IS", "ANY", "AT_LEAST"],
      parents: [{ order: 1, slug: "look" }],
    };
    const filtered = (
      ...rules: readonly QueryFilterRule[]
    ): Partial<ValuePanelProperties> => ({
      query: { ...EMPTY, filtering: { rules } },
    });
    const picked: QueryFilterRule = {
      field: "size",
      operator: "IS",
      values: ["size-tiny"],
    };
    const typed: QueryFilterRule = {
      field: "size",
      operator: "IS",
      values: ["90"],
    };
    it("lists them in order with their counts, under the inputs and over the ranges", () => {
      open(SIZE, {}, VALUES);

      expect(
        screen
          .getAllByRole("button", { name: /^(?:Values|By ten)/u })
          .map((button) => button.textContent),
      ).toStrictEqual(["Values", "By ten"]);
      expect(
        screen.getAllByRole("treeitem").map((row) => row.textContent),
      ).toStrictEqual(["Tiny1,200", "Huge"]);
    });

    it("lists nothing for one that has no values", () => {
      open({});

      expect(screen.queryByTestId("option-groups")).toBeNull();
    });

    it("ticks them into one is rule, beside a typed is, neither showing the other's", () => {
      const rules = open(SIZE, filtered(typed), VALUES);

      expect(held()).toBe("90");
      expect(isChecked(/^Tiny/u)).toBe("false");

      tick("Huge");
      fireEvent.click(screen.getByRole("treeitem", { name: /^Tiny/u }));

      expect(rules()).toStrictEqual([
        typed,
        { field: "size", operator: "IS", values: ["size-huge", "size-tiny"] },
      ]);
      expect(held()).toBe("90");
      expect(heading(/^Values/u).textContent).toContain("2 picked");
      expect(linked(rules())).toStrictEqual(rules());
    });

    it("types a filter beside the ticked ones, and clears it alone", () => {
      const rules = open(SIZE, filtered(picked), VALUES);

      expect(held()).toBe("");

      choose("AT_LEAST");
      type("Value", "60");
      apply();

      expect(rules()).toStrictEqual([
        picked,
        { field: "size", operator: "AT_LEAST", values: ["60"] },
      ]);

      type("Value", "");
      apply();

      expect(rules()).toStrictEqual([picked]);
      expect(isChecked(/^Tiny/u)).toBe("true");
    });

    it("keeps any value the typed panel's, which ticking leaves alone", () => {
      const any: QueryFilterRule = {
        field: "size",
        operator: "ANY",
        values: [],
      };
      const rules = open(SIZE, filtered(any), VALUES);

      expect(isChecked(/^Tiny/u)).toBe("false");

      fireEvent.click(screen.getByRole("treeitem", { name: /^Tiny/u }));
      tick("Huge");

      expect(rules()).toStrictEqual([
        any,
        { field: "size", operator: "IS", values: ["size-tiny", "size-huge"] },
      ]);
    });

    it("writes to its own or, leaving the filters that must all match", () => {
      const rules = open(
        SIZE,
        { either: "or-1", ...filtered(picked, { ...typed, either: "or-1" }) },
        VALUES,
      );

      expect(isChecked(/^Tiny/u)).toBe("false");

      tick("Huge");

      expect(rules()).toStrictEqual([
        picked,
        { ...typed, either: "or-1" },
        {
          either: "or-1",
          field: "size",
          operator: "IS",
          values: ["size-huge"],
        },
      ]);
    });

    it("blocks a tick the filter has no room for, saying why", () => {
      const rules = open(
        SIZE,
        { limits: { filterNodes: 1 }, ...filtered(typed) },
        VALUES,
      );
      const row = screen.getByRole("treeitem", { name: /^Tiny/u });

      fireEvent.click(row);

      expect(row.textContent).toContain("Filter limit reached");
      expect(rules()).toBeUndefined();
    });

    it("keeps a required one's last tick, unless a typed filter meets it", () => {
      const required = { ...SIZE, isFilteringRequired: true };
      const rules = open(required, filtered(picked), VALUES);

      fireEvent.click(screen.getByRole("treeitem", { name: /^Tiny/u }));

      expect(rules()).toBeUndefined();

      cleanup();
      const both = open(required, filtered(typed, picked), VALUES);
      fireEvent.click(screen.getByRole("treeitem", { name: /^Tiny/u }));

      expect(both()).toStrictEqual([typed]);
    });
  });
});
