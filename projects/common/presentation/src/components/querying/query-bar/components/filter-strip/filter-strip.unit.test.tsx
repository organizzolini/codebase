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

import { QueryBar } from "../../query-bar";
import { CATALOG, EMPTY_QUERY } from "../../query-bar.fixtures";

import { FilterStrip } from "./filter-strip";

import type {
  QueryCatalog,
  QueryFilterRule,
  QueryNumberOperator,
  QueryState,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const EVEN: QueryFilterRule = {
  filters: ["even"],
  group: "parity",
  operator: "any",
};

/** A catalog whose Digits takes operators, "is at least" first. */
const COMPARING: QueryCatalog = {
  ...CATALOG,
  fields: [
    {
      maximum: 23,
      minimum: 0,
      name: "Digits",
      numeric: true,
      operators: [
        "gte",
        "eq",
        "neq",
        "gt",
        "lt",
        "lte",
        "between",
        "not_between",
      ],
      slug: "digits",
      step: 1,
    },
    { name: "Length", numeric: true, slug: "length" },
  ],
};

// 🔐 Private Functions

/** Every query the bar handed over, in order. */
const emitted: QueryState[] = [];

/** The panel's Apply button. */
function apply(): HTMLButtonElement {
  return screen.getByRole("button", { name: "Apply" });
}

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
    failedGroups?: readonly string[];
    initial?: readonly QueryFilterRule[];
    onLoadFilters?: (group: string) => void;
  }>,
): ReactNode {
  const {
    catalog = CATALOG,
    failedGroups,
    initial,
    onLoadFilters,
  } = properties;
  const [value, setValue] = useState<QueryState>(
    initial === undefined
      ? EMPTY_QUERY
      : { ...EMPTY_QUERY, filtering: { rules: initial } },
  );

  return (
    <QueryBar
      catalog={catalog}
      failedGroups={failedGroups}
      onChange={(next) => {
        emitted.push(next);
        setValue(next);
      }}
      onLoadFilters={onLoadFilters}
      value={value}
    />
  );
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

const rule = (
  operator: QueryNumberOperator,
  ...values: number[]
): QueryFilterRule => ({ field: "digits", operator, values });

/** The strip over one Digits comparison. */
function compare(initial: QueryFilterRule): void {
  render(
    <Harness
      catalog={COMPARING}
      initial={[initial]}
    />,
  );
}

/** Types into a box of the open panel. */
async function type(name: string, value: string): Promise<void> {
  fireEvent.change(await screen.findByRole("spinbutton", { name }), {
    target: { value },
  });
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

    expect(rules()).toStrictEqual([{ ...EVEN, filters: ["even", "odd"] }]);

    press(tree, /^Even/);
    press(tree, /^Odd/);

    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("ticks into the group's first any rule, past a none rule", async () => {
    const none: QueryFilterRule = { ...EVEN, operator: "none" };

    render(<Harness initial={[none]} />);
    const tree = await open("Filter");

    press(tree, /^Parity/);

    expect(
      within(tree)
        .getByRole("treeitem", { name: /^Even/ })
        .getAttribute("aria-checked"),
    ).toBe("false");

    press(tree, /^Odd/);

    expect(rules()).toStrictEqual([none, { ...EVEN, filters: ["odd"] }]);

    press(tree, /^Even/);

    expect(rules()).toStrictEqual([
      none,
      { ...EVEN, filters: ["odd", "even"] },
    ]);
  });

  it("adds a range rule from a ticked numeric field, and removes it", async () => {
    render(<Harness initial={[EVEN]} />);
    const tree = await open("Filter");

    press(tree, /^Range/);

    press(tree, /^Digits/);

    expect(rules()).toStrictEqual([EVEN, { field: "digits" }]);

    press(tree, /^Digits/);

    expect(rules()).toStrictEqual([EVEN]);
  });

  it("loads a group's filters when the menu opens it", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();

    render(<Harness onLoadFilters={onLoadFilters} />);
    const tree = await open("Filter");

    press(tree, /^Primes/);

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("draws a rule as group, operator and values, then its ellipsis", () => {
    render(<Harness initial={[{ ...EVEN, filters: [] }]} />);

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
  ])("labels the values %j as %s", (filters, label) => {
    render(<Harness initial={[{ ...EVEN, filters }]} />);

    expect(strip().getByText(label)).toBeDefined();
  });

  it("changes the operator", async () => {
    render(<Harness initial={[EVEN]} />);
    press(await open("is any of"), /^is none of/);

    expect(rules()).toStrictEqual([{ ...EVEN, operator: "none" }]);
    expect(button("is none of")).toBeDefined();
  });

  it("moves a rule to another group with no values", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();

    render(
      <Harness
        initial={[{ ...EVEN, operator: "none" }]}
        onLoadFilters={onLoadFilters}
      />,
    );
    press(await open("Parity"), /^Primes/);

    expect(rules()).toStrictEqual([
      { filters: [], group: "primes", operator: "none" },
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

    expect(rules()).toStrictEqual([{ field: "digits" }]);

    await waitFor(() => {
      expect(screen.queryByRole("tree")).toBeNull();
    });
    tree = await open("Digits");
    press(tree, /^Primes/);

    expect(rules()).toStrictEqual([
      { filters: [], group: "primes", operator: "any" },
    ]);
  });

  it("ticks values from the values button, removing the rule with the last", async () => {
    render(<Harness initial={[EVEN]} />);
    const tree = await open("Even");

    press(tree, /^Odd/);

    expect(rules()).toStrictEqual([{ ...EVEN, filters: ["even", "odd"] }]);

    press(tree, /^Even/);
    press(tree, /^Odd/);

    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("loads the filters when the values button opens", async () => {
    const onLoadFilters = vi.fn<(group: string) => void>();

    render(
      <Harness
        initial={[{ filters: [], group: "primes", operator: "any" }]}
        onLoadFilters={onLoadFilters}
      />,
    );

    expect(onLoadFilters).not.toHaveBeenCalled();

    await open("Any value");

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("primes");
  });

  it("asks once for the filters a link names, then names them", () => {
    const onLoadFilters = vi.fn<(group: string) => void>();
    const initial: QueryFilterRule[] = [
      { filters: ["two"], group: "primes", operator: "any" },
      { filters: ["three"], group: "primes", operator: "none" },
    ];
    const { rerender } = render(
      <Harness
        initial={initial}
        onLoadFilters={onLoadFilters}
      />,
    );

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith("primes");
    expect(button("two")).toBeDefined();

    rerender(
      <Harness
        catalog={{
          ...CATALOG,
          groups: CATALOG.groups.map((group) =>
            group.slug === "primes"
              ? { ...group, filters: [{ name: "Two", slug: "two" }] }
              : group,
          ),
        }}
        initial={initial}
        onLoadFilters={onLoadFilters}
      />,
    );

    expect(button("Two")).toBeDefined();
  });

  it("adds another empty rule on the same group beside it", async () => {
    render(<Harness initial={[EVEN, { field: "digits" }]} />);
    await option("Add another");

    expect(rules()).toStrictEqual([
      EVEN,
      { filters: [], group: "parity", operator: "any" },
      { field: "digits" },
    ]);
  });

  it("moves, keeps only and removes a rule from its ellipsis", async () => {
    render(<Harness initial={[EVEN, { field: "digits" }]} />);
    await option("Move right");

    expect(rules()).toStrictEqual([{ field: "digits" }, EVEN]);

    await option("Only", 1);

    expect(rules()).toStrictEqual([EVEN]);

    await option("Remove");

    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("offers a range no other rule", async () => {
    render(<Harness initial={[{ field: "digits" }]} />);
    fireEvent.click(button("Digits options"));
    await screen.findByRole("menu");

    expect(screen.queryByRole("menuitem", { name: "Add another" })).toBeNull();
  });

  it.each([
    [{ end: 100, start: 40 }, "from 40 to below 100"],
    [{ start: 40 }, "from 40"],
    [{ end: 100 }, "below 100"],
    [{}, "any value"],
    [{ end: 5, outside: true, start: 3 }, "outside 3 to below 5"],
    [{ outside: true, start: 40 }, "outside from 40"],
    [{ end: 100, outside: true }, "outside below 100"],
    [{ outside: true }, "any value"],
  ])("draws the range %j as %s", (bounds, label) => {
    render(<Harness initial={[{ ...bounds, field: "digits" }]} />);

    expect(names()).toStrictEqual([
      "Filter",
      "Digits",
      label,
      "Digits options",
    ]);
  });

  it("writes the bounds from the panel, and closes it", async () => {
    render(<Harness initial={[{ field: "digits" }]} />);
    fireEvent.click(button("any value"));
    fireEvent.change(await screen.findByRole("spinbutton", { name: "From" }), {
      target: { value: "40" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(rules()).toStrictEqual([{ field: "digits", start: 40 }]);
    await waitFor(() => {
      expect(screen.queryByRole("spinbutton")).toBeNull();
    });
  });

  it("writes an outside range from the panel", async () => {
    render(<Harness initial={[{ field: "digits", start: 40 }]} />);
    fireEvent.click(button(/^from/));
    fireEvent.click(await screen.findByRole("checkbox", { name: "Outside" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(rules()).toStrictEqual([
      { field: "digits", outside: true, start: 40 },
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
          initial={[{ field: "digits", start: 40 }]}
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
    render(<Harness initial={[{ field: "digits", start: 40 }]} />);
    await clearFrom(/^from/);

    expect(emitted).toHaveLength(1);
    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("keeps a rule that had no bound, changing nothing", async () => {
    render(<Harness initial={[{ field: "digits" }]} />);
    await clearFrom(/^any/);

    expect(emitted).toStrictEqual([]);
  });

  it("closes a removed rule's menu rather than handing it to the next", async () => {
    const odd: QueryFilterRule = { ...EVEN, filters: ["odd"] };

    render(<Harness initial={[EVEN, odd]} />);

    press(await open("Even"), /^Even/);

    expect(rules()).toStrictEqual([odd]);
    await waitFor(() => {
      expect(screen.queryByRole("tree")).toBeNull();
    });
  });

  it("says a rule's filters are loading, not that there are none", async () => {
    render(
      <Harness initial={[{ filters: [], group: "primes", operator: "any" }]} />,
    );
    fireEvent.click(button("Any value"));

    await expect(screen.findByText("Loading…")).resolves.toBeDefined();
    expect(screen.queryByText("No results")).toBeNull();
  });

  it("says a rule's failed filters could not load", async () => {
    render(
      <Harness
        failedGroups={["primes"]}
        initial={[{ filters: [], group: "primes", operator: "any" }]}
      />,
    );
    fireEvent.click(button("Any value"));

    await expect(screen.findByText("Could not load")).resolves.toBeDefined();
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

  it.each([
    ["Loading…", []],
    ["Could not load", ["shapes"]],
  ])("says %s of a lazy group above nested ones", async (status, failed) => {
    const children = [{ name: "Primes", slug: "primes" }];

    render(
      <Harness
        catalog={{
          ...CATALOG,
          groups: [{ children, name: "Shapes", slug: "shapes" }],
        }}
        failedGroups={failed}
      />,
    );

    press(await open("Filter"), /^Shapes/);

    expect(screen.getByText(status)).toBeDefined();
  });

  describe("comparisons", () => {
    it("starts a ticked field's rule with its first operator and no value", async () => {
      render(<Harness catalog={COMPARING} />);
      const tree = await open("Filter");

      press(tree, /^Range/);
      press(tree, /^Digits/);

      expect(rules()).toStrictEqual([rule("gte")]);
      expect(names()).toStrictEqual([
        "Filter",
        "Digits",
        "is at least",
        "Enter...",
        "Digits options",
      ]);
    });

    it("offers the eight words in one order", async () => {
      compare(rule("eq", 9));
      const tree = await open("equals");

      expect(
        within(tree)
          .getAllByRole("treeitem")
          .map((item: HTMLElement) => item.textContent),
      ).toStrictEqual([
        "equals",
        "does not equal",
        "is greater than",
        "is at least",
        "is less than",
        "is at most",
        "is between",
        "is not between",
      ]);
    });

    it.each([
      [rule("eq", 9), /^is between/, rule("between", 9)],
      [rule("between", 9, 17), /^equals/, rule("eq", 9)],
      [rule("between", 9, 17), /^is not between/, rule("not_between", 9, 17)],
      [rule("eq"), /^is less than/, rule("lt")],
    ])("changes %j by %s", async (initial, name, expected) => {
      compare(initial);
      press(await open(/^(?:equals|is between)$/), name);

      expect(rules()).toStrictEqual([expected]);
    });

    it.each([
      [rule("eq", 9), "9"],
      [rule("between", 9, 17), "9 – 17"],
      [rule("between", 9), "9 – …"],
      [rule("lte"), "Enter..."],
    ])("says the value of %j as %s", (initial, label) => {
      compare(initial);

      expect(names()[3]).toBe(label);
    });

    it("applies one value within the field's limits, and closes", async () => {
      compare(rule("eq"));
      fireEvent.click(button("Enter..."));
      const box = await screen.findByRole<HTMLInputElement>("spinbutton", {
        name: "Value",
      });

      expect([box.min, box.max, box.step]).toStrictEqual(["0", "23", "1"]);

      await type("Value", "9");
      fireEvent.click(apply());

      expect(rules()).toStrictEqual([rule("eq", 9)]);
      await waitFor(() => {
        expect(screen.queryByRole("spinbutton")).toBeNull();
      });
    });

    it("refuses a between out of order, or with one end", async () => {
      compare(rule("between", 9));
      fireEvent.click(button("9 – …"));
      await screen.findByRole("spinbutton", { name: "From" });

      expect(screen.getByRole("status").textContent).toBe("Enter both values.");
      expect(apply().disabled).toBe(true);

      await type("To", "8");

      expect(screen.getByRole("alert").textContent).toBe(
        "From must be no greater than To.",
      );
      expect(apply().disabled).toBe(true);

      await type("To", "9");
      fireEvent.click(apply());

      expect(rules()).toStrictEqual([rule("between", 9, 9)]);
    });

    it("removes a rule whose value is cleared", async () => {
      compare(rule("eq", 9));
      fireEvent.click(button("9"));
      await type("Value", "");
      fireEvent.click(apply());

      expect(emitted.at(-1)).not.toHaveProperty("filtering");
    });

    it("keeps a rule that had no value, changing nothing", async () => {
      compare(rule("eq"));
      fireEvent.click(button("Enter..."));
      await screen.findByRole("spinbutton", { name: "Value" });
      fireEvent.click(apply());

      expect(emitted).toHaveLength(0);
    });

    it("refuses a value past the filter cap", async () => {
      render(
        <Harness
          catalog={{ ...COMPARING, limits: { filterNodes: 1 } }}
          initial={[rule("eq")]}
        />,
      );
      fireEvent.click(button("Enter..."));
      await screen.findByRole("spinbutton", { name: "Value" });

      expect(apply().disabled).toBe(true);
    });

    it("moves to a field without operators, and back to the first", async () => {
      compare(rule("eq", 9));
      let tree = await open("Digits");

      press(tree, /^Range/);
      press(tree, /^Length/);

      expect(rules()).toStrictEqual([{ field: "length" }]);

      tree = await open("Length");
      press(tree, /^Range/);
      press(tree, /^Digits/);

      expect(rules()).toStrictEqual([rule("gte")]);
    });
  });
});
