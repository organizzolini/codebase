import {
  type BoundFunctions,
  fireEvent,
  type queries,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QueryBar } from "../../../../query-bar";
import {
  CATALOG,
  EMPTY_QUERY,
  REQUIRED_CATALOG,
  ROWS,
} from "../../../../query-bar.fixtures";

import { FilterStrip } from "./filter-strip";

import type {
  QueryAttribute,
  QueryCatalog,
  QueryFilterRule,
  QueryNumberOperator,
  QueryState,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const EVEN: QueryFilterRule = {
  field: "parity",
  operator: "IS",
  values: ["even"],
};

const DIGITS: QueryFilterRule = {
  field: "digits",
  operator: "BETWEEN",
  values: ["", ""],
};

/** Both picked from and compared. */
const LENGTH: QueryAttribute = {
  continuous: { kind: "number" },
  discrete: { options: [{ name: "One", slug: "one" }] },
  name: "Length",
  slug: "length",
  strips: ["filter"],
};

/** A catalog whose Digits takes every comparison, "is at least" first. */
const COMPARING: QueryCatalog = {
  ...CATALOG,
  attributes: [
    ...CATALOG.attributes.map((attribute) =>
      attribute.slug === "digits"
        ? {
            ...attribute,
            continuous: {
              kind: "number" as const,
              maximum: 23,
              minimum: 0,
              operators: [
                "GTE",
                "EQ",
                "NEQ",
                "GT",
                "LT",
                "LTE",
                "BETWEEN",
                "NOT_BETWEEN",
              ] as const,
              step: 1,
            },
          }
        : attribute,
    ),
    {
      continuous: { kind: "number" },
      name: "Width",
      slug: "width",
      strips: ["filter"],
    },
  ],
};

// 🔐 Private Functions

/** The panel's Apply button. */
function apply(): HTMLButtonElement {
  return screen.getByRole("button", { name: "Apply" });
}

/** The strip over one Digits comparison. */
function compare(initial: QueryFilterRule): void {
  render(
    <Harness
      catalog={COMPARING}
      initial={[initial]}
    />,
  );
}

/** A comparison of Digits. */
function compared(
  operator: QueryNumberOperator,
  ...values: string[]
): QueryFilterRule {
  return { field: "digits", operator, values };
}

/** Types into a box of the open panel. */
async function type(name: string, value: string): Promise<void> {
  fireEvent.change(await screen.findByRole("spinbutton", { name }), {
    target: { value },
  });
}

/** Every query the bar handed over, in order. */
const emitted: QueryState[] = [];

/** A button of the Filter strip, by its name. */
function button(name: RegExp | string): HTMLElement {
  return strip().getByRole("button", { name });
}

/** Empties From in a range's panel and applies it. */
async function clearFrom(name: RegExp): Promise<void> {
  fireEvent.click(button(name));
  fireEvent.change(await screen.findByRole("spinbutton", { name: "From" }), {
    target: { value: "" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Apply" }));
}

/** The bar over a query it keeps. */
function Harness(
  properties: Readonly<{
    catalog?: QueryCatalog;
    failedAttributes?: readonly string[];
    initial?: readonly QueryFilterRule[];
    onLoadOptions?: (attribute: string) => void;
  }>,
): ReactNode {
  const {
    catalog = CATALOG,
    failedAttributes,
    initial,
    onLoadOptions,
  } = properties;
  const [value, setValue] = useState<QueryState>(
    initial === undefined
      ? EMPTY_QUERY
      : { ...EMPTY_QUERY, filtering: { rules: initial } },
  );

  return (
    <QueryBar
      catalog={catalog}
      failedAttributes={failedAttributes}
      onChange={(next) => {
        emitted.push(next);
        setValue(next);
      }}
      onLoadOptions={onLoadOptions}
      value={value}
    />
  );
}

/** The names of the open ellipsis menu's options. */
async function listOptions(index: number): Promise<(null | string)[]> {
  fireEvent.click(
    nth(strip().getAllByRole("button", { name: /options$/ }), index),
  );
  const items = await screen.findAllByRole("menuitem");

  return items.map((item) => item.textContent);
}

/** The names of a facet's buttons, ellipses included. */
function names(): string[] {
  return strip()
    .getAllByRole("button")
    .map(
      (item: HTMLElement) =>
        item.getAttribute("aria-label") ?? item.textContent,
    );
}

/** The item at an index, which the test has already shown is there. */
function nth<T>(items: readonly T[], index: number): T {
  const item = items[index];

  if (item === undefined) {
    throw new Error(`Nothing at ${index}`);
  }

  return item;
}

/** Opens a button's tree. */
async function open(name: RegExp | string): Promise<HTMLElement> {
  fireEvent.click(button(name));

  return screen.findByRole("tree");
}

/** Opens the nth facet's ellipsis and presses an option. */
async function option(name: string, index = 0): Promise<void> {
  fireEvent.click(
    nth(strip().getAllByRole("button", { name: /options$/ }), index),
  );
  fireEvent.click(await screen.findByRole("menuitem", { name }));
}

/** A row of a tree, by the start of its name. */
function press(tree: HTMLElement, name: RegExp): void {
  fireEvent.click(within(tree).getByRole("treeitem", { name }));
}

/** The rules last handed over. */
function rules(): readonly QueryFilterRule[] | undefined {
  return emitted.at(-1)?.filtering?.rules;
}

/** The Filter strip's queries. */
function strip(): BoundFunctions<typeof queries> {
  return within(screen.getByRole("group", { name: "Filter" }));
}

describe("filter strip", () => {
  beforeEach(() => {
    emitted.length = 0;
  });

  it("starts a rule from a ticked filter, adds to it, and drops it when cleared", async () => {
    render(<Harness />);
    const tree = await open("Filter");

    press(tree, /^Parity/);
    press(tree, /^Even/);

    expect(rules()).toStrictEqual([EVEN]);

    press(tree, /^Odd/);

    expect(rules()).toStrictEqual([{ ...EVEN, values: ["even", "odd"] }]);

    press(tree, /^Even/);
    press(tree, /^Odd/);

    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("ticks into the group's first any rule, past a none rule", async () => {
    const none: QueryFilterRule = { ...EVEN, negated: true };

    render(<Harness initial={[none]} />);
    const tree = await open("Filter");

    press(tree, /^Parity/);

    expect(
      within(tree)
        .getByRole("treeitem", { name: /^Even/ })
        .getAttribute("aria-checked"),
    ).toBe("false");

    press(tree, /^Odd/);

    expect(rules()).toStrictEqual([none, { ...EVEN, values: ["odd"] }]);

    press(tree, /^Even/);

    expect(rules()).toStrictEqual([none, { ...EVEN, values: ["odd", "even"] }]);
  });

  it("adds a range rule from a ticked numeric field, and removes it", async () => {
    render(<Harness initial={[EVEN]} />);
    const tree = await open("Filter");

    press(tree, /^Range/);

    press(tree, /^Digits/);

    expect(rules()).toStrictEqual([EVEN, DIGITS]);

    press(tree, /^Digits/);

    expect(rules()).toStrictEqual([EVEN]);
  });

  it("loads a group's filters when the menu opens it", async () => {
    const onLoadOptions = vi.fn<(attribute: string) => void>();

    render(<Harness onLoadOptions={onLoadOptions} />);
    const tree = await open("Filter");

    press(tree, /^Primes/);

    expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("draws a rule as group, operator and values, then its ellipsis", () => {
    render(<Harness initial={[{ ...EVEN, values: [] }]} />);

    expect(names()).toStrictEqual([
      "Filter",
      "Parity",
      "is any of",
      "Any value",
      "Parity options",
    ]);
  });

  it.each([
    [["even"], "Even"],
    [["even", "odd"], "Even +1"],
  ])("labels the values %j as %s", (values, label) => {
    render(<Harness initial={[{ ...EVEN, values }]} />);

    expect(strip().getByText(label)).toBeDefined();
  });

  it("changes the operator", async () => {
    render(<Harness initial={[EVEN]} />);
    press(await open("is any of"), /^is none of/);

    expect(rules()).toStrictEqual([{ ...EVEN, negated: true }]);
    expect(button("is none of")).toBeDefined();
  });

  it("moves a rule to another group with no values", async () => {
    const onLoadOptions = vi.fn<(attribute: string) => void>();

    render(
      <Harness
        initial={[{ ...EVEN, negated: true }]}
        onLoadOptions={onLoadOptions}
      />,
    );
    press(await open("Parity"), /^Primes/);

    expect(rules()).toStrictEqual([
      { field: "primes", negated: true, operator: "IS", values: [] },
    ]);
  });

  it("changes nothing when the current group is picked", async () => {
    render(<Harness initial={[EVEN]} />);
    press(await open("Parity"), /^Parity/);

    expect(emitted).toStrictEqual([]);
  });

  it("moves a rule to a field and back to a group", async () => {
    render(<Harness initial={[EVEN]} />);
    let tree = await open("Parity");

    press(tree, /^Range/);
    press(tree, /^Digits/);

    expect(rules()).toStrictEqual([DIGITS]);

    await waitFor(() => {
      expect(screen.queryByRole("tree")).toBeNull();
    });
    tree = await open("Digits");
    press(tree, /^Primes/);

    expect(rules()).toStrictEqual([
      { field: "primes", operator: "IS", values: [] },
    ]);
  });

  it("ticks values from the values button, removing the rule with the last", async () => {
    render(<Harness initial={[EVEN]} />);
    const tree = await open("Even");

    press(tree, /^Odd/);

    expect(rules()).toStrictEqual([{ ...EVEN, values: ["even", "odd"] }]);

    press(tree, /^Even/);
    press(tree, /^Odd/);

    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("loads the filters when the values button opens", async () => {
    const onLoadOptions = vi.fn<(attribute: string) => void>();

    render(
      <Harness
        initial={[{ field: "primes", operator: "IS", values: [] }]}
        onLoadOptions={onLoadOptions}
      />,
    );

    expect(onLoadOptions).not.toHaveBeenCalled();

    await open("Any value");

    expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("asks once for the filters a link names, then names them", () => {
    const onLoadOptions = vi.fn<(attribute: string) => void>();
    const initial: QueryFilterRule[] = [
      { field: "primes", operator: "IS", values: ["two"] },
      { field: "primes", negated: true, operator: "IS", values: ["three"] },
    ];
    const { rerender } = render(
      <Harness
        initial={initial}
        onLoadOptions={onLoadOptions}
      />,
    );

    expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("primes");
    expect(button("two")).toBeDefined();

    rerender(
      <Harness
        catalog={{
          ...CATALOG,
          attributes: CATALOG.attributes.map((attribute) =>
            attribute.slug === "primes"
              ? {
                  ...attribute,
                  discrete: { options: [{ name: "Two", slug: "two" }] },
                }
              : attribute,
          ),
        }}
        initial={initial}
        onLoadOptions={onLoadOptions}
      />,
    );

    expect(button("Two")).toBeDefined();
  });

  it("searches the move menu by an attribute's keywords", async () => {
    const attributes = CATALOG.attributes.map((attribute) =>
      attribute.slug === "primes"
        ? { ...attribute, keywords: ["sieve"] }
        : attribute,
    );

    render(
      <Harness
        catalog={{ ...CATALOG, attributes }}
        initial={[EVEN]}
      />,
    );
    const tree = await open("Parity");

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "sieve" },
    });

    expect(
      within(tree).getByRole("treeitem", { name: /Primes/u }),
    ).toBeDefined();
  });

  it("adds another empty rule on the same group beside it", async () => {
    render(<Harness initial={[EVEN, DIGITS]} />);
    await option("Add another");

    expect(rules()).toStrictEqual([
      EVEN,
      { field: "parity", operator: "IS", values: [] },
      DIGITS,
    ]);
  });

  it("moves, keeps only and removes a rule from its ellipsis", async () => {
    render(<Harness initial={[EVEN, DIGITS]} />);
    await option("Move right");

    expect(rules()).toStrictEqual([DIGITS, EVEN]);

    await option("Only", 1);

    expect(rules()).toStrictEqual([EVEN]);

    await option("Remove");

    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("joins alternatives by or, and keeps one so when it moves", async () => {
    const alternatives = [
      { ...EVEN, either: "search" },
      { ...EVEN, either: "search", values: ["odd"] },
    ];

    render(<Harness initial={[...alternatives, DIGITS]} />);

    expect(button("Parity")).toBeDefined();
    expect(button("Digits")).toBeDefined();

    fireEvent.click(button("or Parity"));
    fireEvent.click(await screen.findByRole("treeitem", { name: /Primes/u }));

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      alternatives[0],
      { either: "search", field: "primes", operator: "IS", values: [] },
      DIGITS,
    ]);
  });

  it("offers a range no other rule", async () => {
    render(<Harness initial={[DIGITS]} />);
    fireEvent.click(button("Digits options"));
    await screen.findByRole("menu");

    expect(screen.queryByRole("menuitem", { name: "Add another" })).toBeNull();
  });

  it.each([
    [["40", "100"], false, "from 40 to below 100"],
    [["40", ""], false, "from 40"],
    [["", "100"], false, "below 100"],
    [["", ""], false, "any value"],
    [["3", "5"], true, "outside 3 to below 5"],
    [["40", ""], true, "outside from 40"],
    [["", "100"], true, "outside below 100"],
    [["", ""], true, "any value"],
  ])("draws the range %j as %s", (values, negated, label) => {
    render(<Harness initial={[{ ...DIGITS, negated, values }]} />);

    expect(names()).toStrictEqual([
      "Filter",
      "Digits",
      label,
      "Digits options",
    ]);
  });

  it("writes the bounds from the panel, and closes it", async () => {
    render(<Harness initial={[DIGITS]} />);
    fireEvent.click(button("any value"));
    fireEvent.change(await screen.findByRole("spinbutton", { name: "From" }), {
      target: { value: "40" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(rules()).toStrictEqual([{ ...DIGITS, values: ["40", ""] }]);
    await waitFor(() => {
      expect(screen.queryByRole("spinbutton")).toBeNull();
    });
  });

  it("writes an outside range from the panel", async () => {
    render(<Harness initial={[{ ...DIGITS, values: ["40", ""] }]} />);
    fireEvent.click(button(/^from/));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Outside" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(rules()).toStrictEqual([
      { ...DIGITS, negated: true, values: ["40", ""] },
    ]);
  });

  it.each([
    [3, false],
    [2, true],
  ])(
    "under a cap of %i parts, refuses Outside: %s",
    async (filterNodes, isRefused) => {
      render(
        <Harness
          catalog={{ ...CATALOG, limits: { filterNodes } }}
          initial={[{ ...DIGITS, values: ["40", ""] }]}
        />,
      );
      fireEvent.click(button(/^from/));
      fireEvent.click(await screen.findByRole("checkbox", { name: "Outside" }));

      expect(
        screen.getByRole<HTMLButtonElement>("button", { name: "Apply" })
          .disabled,
      ).toBe(isRefused);
    },
  );

  it("removes a rule whose last bound is cleared", async () => {
    render(<Harness initial={[{ ...DIGITS, values: ["40", ""] }]} />);
    await clearFrom(/^from/);

    expect(emitted).toHaveLength(1);
    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("keeps a rule that had no bound, changing nothing", async () => {
    render(<Harness initial={[DIGITS]} />);
    await clearFrom(/^any/);

    expect(emitted).toStrictEqual([]);
  });

  it("closes a removed rule's menu rather than handing it to the next", async () => {
    const odd: QueryFilterRule = { ...EVEN, values: ["odd"] };

    render(<Harness initial={[EVEN, odd]} />);

    press(await open("Even"), /^Even/);

    expect(rules()).toStrictEqual([odd]);
    await waitFor(() => {
      expect(screen.queryByRole("tree")).toBeNull();
    });
  });

  it("says a rule's filters are loading, not that there are none", async () => {
    render(
      <Harness initial={[{ field: "primes", operator: "IS", values: [] }]} />,
    );
    fireEvent.click(button("Any value"));

    await expect(screen.findByText("Loading…")).resolves.toBeDefined();
    expect(screen.queryByText("No results")).toBeNull();
  });

  it("says a rule's failed filters could not load", async () => {
    render(
      <Harness
        failedAttributes={["primes"]}
        initial={[{ field: "primes", operator: "IS", values: [] }]}
      />,
    );
    fireEvent.click(button("Any value"));

    await expect(screen.findByText("Could not load")).resolves.toBeDefined();
  });

  it("offers an attribute's options and its range in one branch", async () => {
    render(<Harness catalog={{ ...CATALOG, attributes: [LENGTH] }} />);
    const tree = await open("Filter");

    press(tree, /^Length/);
    press(tree, /^One/);
    press(tree, /^Range/);

    expect(rules()).toStrictEqual([
      { field: "length", operator: "IS", values: ["one"] },
      { field: "length", operator: "BETWEEN", values: ["", ""] },
    ]);
  });

  it("says a negated range is outside it", () => {
    render(
      <Harness initial={[{ ...DIGITS, negated: true, values: ["40", ""] }]} />,
    );

    expect(names()).toStrictEqual([
      "Filter",
      "Digits",
      "outside from 40",
      "Digits options",
    ]);
  });

  it.each([
    [[], "Loading…"],
    [["length"], "Could not load"],
  ])(
    "says %j options are not there, beside the range",
    async (failedAttributes, said) => {
      render(
        <Harness
          catalog={{ ...CATALOG, attributes: [{ ...LENGTH, discrete: {} }] }}
          failedAttributes={failedAttributes}
        />,
      );
      const tree = await open("Filter");

      press(tree, /^Length/);

      expect(within(tree).getByText(said)).toBeDefined();
      expect(
        within(tree).getByRole("treeitem", { name: /^Range/ }),
      ).toBeDefined();
    },
  );

  it("moves a rule from values to range and back", async () => {
    render(
      <Harness
        catalog={{ ...CATALOG, attributes: [LENGTH] }}
        initial={[{ field: "length", operator: "IS", values: ["one"] }]}
      />,
    );
    let tree = await open("Length");

    press(tree, /^Length/);
    press(tree, /^Range/);

    expect(rules()).toStrictEqual([
      { field: "length", operator: "BETWEEN", values: ["", ""] },
    ]);

    await waitFor(() => {
      expect(screen.queryByRole("tree")).toBeNull();
    });
    tree = await open("Length");
    press(tree, /^Length/);
    press(tree, /^Values/);

    expect(rules()).toStrictEqual([
      { field: "length", operator: "IS", values: [] },
    ]);
  });

  it("lists a caller's rows last, and hands their ticks to onPick alone", async () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const onPick = vi.fn<(slugs: readonly string[]) => void>();

    render(
      <FilterStrip
        catalog={{ ...CATALOG, limits: { filterNodes: 1 } }}
        items={[{ label: "Stars", value: "stars" }]}
        onChange={onChange}
        onPick={onPick}
        picked={["stars"]}
        value={EMPTY_QUERY}
      />,
    );
    const tree = await open("Filter");

    expect(within(tree).getAllByRole("treeitem").at(-1)?.textContent).toContain(
      "Stars",
    );

    press(tree, /^Stars/);

    expect(onPick).toHaveBeenCalledExactlyOnceWith(["stars"]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps a caller's row apart from a filter sharing its value", async () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    const onPick = vi.fn<(slugs: readonly string[]) => void>();

    render(
      <FilterStrip
        catalog={CATALOG}
        items={[{ label: "Mine", value: "parity/even" }]}
        onChange={onChange}
        onPick={onPick}
        picked={["parity/even"]}
        value={EMPTY_QUERY}
      />,
    );
    const tree = await open("Filter");

    press(tree, /^Parity/);
    press(tree, /^Even/);

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...EMPTY_QUERY,
      filtering: { rules: [EVEN] },
    });
    expect(onPick).not.toHaveBeenCalled();
  });

  describe("comparisons", () => {
    it("starts a ticked field's rule with its first operator and no value", async () => {
      render(<Harness catalog={COMPARING} />);
      const tree = await open("Filter");

      press(tree, /^Range/);
      press(tree, /^Digits/);

      expect(rules()).toStrictEqual([compared("GTE")]);
      expect(names()).toStrictEqual([
        "Filter",
        "Digits",
        "is at least",
        "Enter...",
        "Digits options",
      ]);
    });

    it("offers the words the catalog lists, in its order", async () => {
      compare(compared("EQ", "9"));
      const tree = await open("equals");

      expect(
        within(tree)
          .getAllByRole("treeitem")
          .map((item: HTMLElement) => item.textContent),
      ).toStrictEqual([
        "is at least",
        "equals",
        "does not equal",
        "is greater than",
        "is less than",
        "is at most",
        "is between",
        "is not between",
      ]);
    });

    it.each([
      [compared("EQ", "9"), /^is between/, compared("BETWEEN")],
      [compared("BETWEEN", "9", "17"), /^equals/, compared("EQ", "9")],
      [
        compared("BETWEEN", "9", "17"),
        /^is not between/,
        compared("NOT_BETWEEN", "9", "17"),
      ],
      [compared("EQ"), /^is less than/, compared("LT")],
    ])("changes %j by %s", async (initial, name, expected) => {
      compare(initial);
      press(await open(/^(?:equals|is between)$/), name);

      expect(rules()).toStrictEqual([expected]);
    });

    it.each([
      [compared("EQ", "9"), "9"],
      [compared("BETWEEN", "9", "17"), "9 – 17"],
      [compared("BETWEEN", "9"), "9 – …"],
      [compared("LTE"), "Enter..."],
    ])("says the value of %j as %s", (initial, label) => {
      compare(initial);

      expect(names()[3]).toBe(label);
    });

    it("applies one value within the attribute's limits, and closes", async () => {
      compare(compared("EQ"));
      fireEvent.click(button("Enter..."));
      const box = await screen.findByRole<HTMLInputElement>("spinbutton", {
        name: "Value",
      });

      expect([box.min, box.max, box.step]).toStrictEqual(["0", "23", "1"]);

      await type("Value", "9");
      fireEvent.click(apply());

      expect(rules()).toStrictEqual([compared("EQ", "9")]);
      await waitFor(() => {
        expect(screen.queryByRole("spinbutton")).toBeNull();
      });
    });

    it("refuses a between out of order, or with one end", async () => {
      compare(compared("BETWEEN", "9"));
      fireEvent.click(button("9 – …"));
      await screen.findByRole("spinbutton", { name: "From" });

      expect(screen.getByRole("status").textContent).toBe("Enter both values.");
      expect(apply().disabled).toBe(true);

      await type("To", "8");

      expect(screen.getByRole("alert").textContent).toBe(
        "From must be no greater than To.",
      );

      await type("To", "9");
      fireEvent.click(apply());

      expect(rules()).toStrictEqual([compared("BETWEEN", "9", "9")]);
    });

    it("removes a rule whose value is cleared", async () => {
      compare(compared("EQ", "9"));
      fireEvent.click(button("9"));
      await type("Value", "");
      fireEvent.click(apply());

      expect(emitted.at(-1)).not.toHaveProperty("filtering");
    });

    it("keeps a rule that had no value, changing nothing", async () => {
      emitted.length = 0;
      compare(compared("EQ"));
      fireEvent.click(button("Enter..."));
      await screen.findByRole("spinbutton", { name: "Value" });
      fireEvent.click(apply());

      expect(emitted).toHaveLength(0);
    });

    it("refuses a value past the filter cap", async () => {
      render(
        <Harness
          catalog={{ ...COMPARING, limits: { filterNodes: 1 } }}
          initial={[compared("EQ")]}
        />,
      );
      fireEvent.click(button("Enter..."));
      await screen.findByRole("spinbutton", { name: "Value" });

      expect(apply().disabled).toBe(true);
    });

    it("moves to an attribute without operators, and back to the first", async () => {
      compare(compared("EQ", "9"));
      let tree = await open("Digits");

      press(tree, /^Range/);
      press(tree, /^Width/);

      expect(rules()).toStrictEqual([
        { field: "width", operator: "BETWEEN", values: ["", ""] },
      ]);

      tree = await open("Width");
      press(tree, /^Range/);
      press(tree, /^Digits/);

      expect(rules()).toStrictEqual([compared("GTE")]);
    });

    it("clears a comparison ticked in the opener", async () => {
      compare(compared("EQ", "9"));
      const tree = await open("Filter");

      press(tree, /^Range/);
      press(tree, /^Digits/);

      expect(emitted.at(-1)).not.toHaveProperty("filtering");
    });
  });

  describe("over a required filter", () => {
    /** A required filter compared in words. */
    const SPAN: QueryFilterRule = {
      field: "span",
      operator: "EQ",
      values: ["4"],
    };
    const WORDED: QueryCatalog = {
      ...CATALOG,
      attributes: [
        {
          continuous: { kind: "number", operators: ["EQ", "BETWEEN"] },
          name: "Span",
          required: { rule: SPAN },
          slug: "span",
          strips: ["filter"],
        },
      ],
    };

    /** A required filter compared as a range. */
    const RANGE: QueryFilterRule = {
      field: "digits",
      operator: "BETWEEN",
      values: ["2", ""],
    };
    const RANGED: QueryCatalog = {
      ...CATALOG,
      attributes: [
        {
          continuous: { kind: "number" },
          name: "Digits",
          required: { rule: RANGE },
          slug: "digits",
          strips: ["filter"],
        },
      ],
    };

    /** A required filter compared as text. */
    const TITLE: QueryFilterRule = {
      field: "title",
      operator: "CONTAINS",
      values: ["a"],
    };
    const TITLED: QueryCatalog = {
      ...CATALOG,
      attributes: [
        {
          continuous: { kind: "text", operators: ["CONTAINS"] },
          name: "Title",
          required: { rule: TITLE },
          slug: "title",
          strips: ["filter"],
        },
      ],
    };

    /** The bar over the required Rows, and any rules beside it. */
    function renderRows(...others: QueryFilterRule[]): void {
      render(
        <Harness
          catalog={REQUIRED_CATALOG}
          initial={[ROWS, ...others]}
        />,
      );
    }

    beforeEach(() => {
      emitted.length = 0;
    });

    it("offers no Remove on the only required rule, but does beside it", async () => {
      renderRows(EVEN);

      await expect(listOptions(0)).resolves.not.toContain("Remove");

      fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
      await waitFor(() => {
        expect(screen.queryByRole("menu")).toBeNull();
      });

      await expect(listOptions(1)).resolves.toContain("Remove");
    });

    it("draws no menu to move the required rule by", () => {
      renderRows();
      fireEvent.click(button("Rows"));

      expect(button("Rows").getAttribute("aria-disabled")).toBe("true");
      expect(screen.queryByRole("tree")).toBeNull();
    });

    it("keeps the last value from its values menu", async () => {
      renderRows();
      press(await open("Four"), /^Four/);

      expect(emitted).toStrictEqual([]);
      expect(button("Four")).toBeDefined();
    });

    it("changes its value by ticking another, then clearing", async () => {
      renderRows();
      const tree = await open("Four");

      press(tree, /^Five/);
      press(tree, /^Four/);

      expect(rules()).toStrictEqual([{ ...ROWS, values: ["5"] }]);
    });

    it("changes its operator", async () => {
      renderRows();
      press(await open("is any of"), /^is none of/);

      expect(rules()).toStrictEqual([{ ...ROWS, negated: true }]);
    });

    it("keeps it from the opener's ticks", async () => {
      renderRows(EVEN);
      const tree = await open("Filter");

      press(tree, /^Rows/);
      press(tree, /^Four/);

      expect(emitted).toStrictEqual([]);
    });

    it("keeps it when a branch's menu clears every value", async () => {
      const grouped: QueryCatalog = {
        ...REQUIRED_CATALOG,
        attributes: REQUIRED_CATALOG.attributes.map((attribute) =>
          attribute.slug === "rows"
            ? { ...attribute, category: "Grid" }
            : attribute,
        ),
      };

      render(
        <Harness
          catalog={grouped}
          initial={[{ ...ROWS, values: ["3", "4", "5"] }]}
        />,
      );
      const tree = await open("Filter");

      fireEvent.click(
        within(tree).getByRole("button", { name: "Grid options" }),
      );
      fireEvent.click(
        await screen.findByRole("menuitemcheckbox", {
          name: "Filter by leaves",
        }),
      );

      expect(emitted).toStrictEqual([]);
    });

    it("keeps it under another facet's Only", async () => {
      renderRows(EVEN, DIGITS);
      await option("Only", 1);

      expect(rules()).toStrictEqual([ROWS, EVEN]);
    });

    it("lets either of two required rules go, never both", async () => {
      renderRows({ ...ROWS, values: ["5"] });

      await option("Remove", 1);

      expect(rules()).toStrictEqual([ROWS]);
      await expect(listOptions(0)).resolves.not.toContain("Remove");
    });

    it("does not count an alternative or a rule with no value", async () => {
      renderRows(
        { ...ROWS, either: "search", values: ["5"] },
        { ...ROWS, values: [] },
      );

      await expect(listOptions(0)).resolves.not.toContain("Remove");
    });

    it("folds with its required facet counted and kept", async () => {
      renderRows(EVEN);
      await option("Fold");

      expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([ROWS, EVEN]);
      expect(button("2 facets, unfold Filter").getAttribute("title")).toBe(
        "Rows, Parity",
      );
    });

    it("keeps a worded comparison's value through a change of operator", async () => {
      render(
        <Harness
          catalog={WORDED}
          initial={[SPAN]}
        />,
      );
      press(await open("equals"), /^is between/);

      expect(rules()).toStrictEqual([
        { field: "span", operator: "BETWEEN", values: ["4", "4"] },
      ]);
    });

    it("keeps a worded comparison when its box is emptied", async () => {
      render(
        <Harness
          catalog={WORDED}
          initial={[SPAN]}
        />,
      );
      fireEvent.click(button("4"));
      await type("Value", "");
      fireEvent.click(apply());

      expect(emitted).toStrictEqual([]);
    });

    it("keeps a range when its bounds are emptied", async () => {
      render(
        <Harness
          catalog={RANGED}
          initial={[RANGE]}
        />,
      );
      await clearFrom(/^from 2$/);

      expect(emitted).toStrictEqual([]);
    });

    it("keeps a text when its value is emptied", async () => {
      render(
        <Harness
          catalog={TITLED}
          initial={[TITLE]}
        />,
      );
      fireEvent.click(button("a"));
      fireEvent.change(await screen.findByRole("textbox"), {
        target: { value: "" },
      });
      fireEvent.click(apply());

      expect(emitted).toStrictEqual([]);
    });
  });
});
