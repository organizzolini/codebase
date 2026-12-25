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

import { QueryBar } from "../../../../../../query-bar";
import {
  EMPTY_QUERY,
  SEARCH_CATALOG,
} from "../../../../../../query-bar.fixtures";

import { TextPanel } from "./text-panel";

import type {
  QueryCatalog,
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

/** Every query the bar handed over, in order. */
const emitted: QueryState[] = [];

// 🔐 Private Functions

/** A button of the Filter strip, by its name. */
function button(name: RegExp | string): HTMLElement {
  return strip().getByRole("button", { name });
}

/** The bar over a query it keeps. */
function Harness(
  properties: Readonly<{
    catalog?: QueryCatalog;
    initial?: readonly QueryFilterRule[];
  }>,
): ReactNode {
  const { catalog = SEARCH_CATALOG, initial } = properties;
  const [value, setValue] = useState<QueryState>(
    initial === undefined
      ? EMPTY_QUERY
      : { ...EMPTY_QUERY, filtering: { rules: initial } },
  );

  return (
    <QueryBar
      catalog={catalog}
      onChange={(next) => {
        emitted.push(next);
        setValue(next);
      }}
      value={value}
    />
  );
}

/** The names of the Filter strip's buttons. */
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

/** Opens a value's panel and returns its input. */
async function openValue(name: string): Promise<HTMLInputElement> {
  fireEvent.click(button(name));

  return screen.findByRole<HTMLInputElement>("textbox", {
    name: "Title value",
  });
}

/** A row of a tree, by the start of its name. */
function press(tree: HTMLElement, name: RegExp): void {
  fireEvent.click(within(tree).getByRole("treeitem", { name }));
}

/** A text rule on the title. */
function rule(
  values: string[],
  operator: QueryFilterRule["operator"] = "MATCHES",
): QueryFilterRule {
  return { field: "title", operator, values };
}

/** The rules last handed over. */
function rules(): readonly QueryFilterRule[] | undefined {
  return emitted.at(-1)?.filtering?.rules;
}

/** The Filter strip's queries. */
function strip(): BoundFunctions<typeof queries> {
  return within(screen.getByRole("group", { name: "Filter" }));
}

describe(TextPanel, () => {
  beforeEach(() => {
    emitted.length = 0;
  });

  it("takes no more characters than the API does", () => {
    render(
      <TextPanel
        label="Title value"
        onApply={() => {}}
        value=""
      />,
    );

    expect(screen.getByRole<HTMLInputElement>("textbox").maxLength).toBe(256);
  });

  it("applies its class name", () => {
    render(
      <TextPanel
        className="text-panel"
        label="Title value"
        onApply={() => {}}
        value=""
      />,
    );

    expect(screen.getByTestId("text-panel").className).toBe("text-panel");
  });

  it("writes only on Enter or Apply", () => {
    const onApply = vi.fn<(value: string) => void>();

    render(
      <TextPanel
        label="Title value"
        onApply={onApply}
        value="am"
      />,
    );
    const input = screen.getByRole<HTMLInputElement>("textbox", {
      name: "Title value",
    });

    fireEvent.change(input, { target: { value: "amāre, a/b" } });

    expect(onApply).not.toHaveBeenCalled();

    fireEvent.submit(input);
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply.mock.calls).toStrictEqual([["amāre, a/b"], ["amāre, a/b"]]);
  });

  it("adds a valueless rule from a ticked text attribute, and removes it", async () => {
    render(<Harness />);
    const tree = await open("Filter");

    press(tree, /^Text/);
    press(tree, /^Title/);

    expect(rules()).toStrictEqual([rule([])]);

    press(tree, /^Title/);

    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("draws attribute, operator and value, then its ellipsis", () => {
    render(<Harness initial={[rule([])]} />);

    expect(names()).toStrictEqual([
      "Filter",
      "Title",
      "matches",
      "Any value",
      "Title options",
    ]);
  });

  it.each([
    [rule(["a, b"]), "a, b"],
    [rule(["am", "rex"]), "am, rex"],
  ])("labels a value without splitting it: %j", (initial, label) => {
    render(<Harness initial={[initial]} />);

    expect(button(label)).toBeDefined();
  });

  it("offers the listed operators in one order, negatives beside theirs", async () => {
    render(<Harness initial={[rule(["am"])]} />);
    const tree = await open("matches");

    expect(
      within(tree)
        .getAllByRole("treeitem")
        .map((item) => item.textContent),
    ).toStrictEqual([
      "matches",
      "is",
      "starts with",
      "does not start with",
      "contains",
      "does not contain",
      "is similar to",
      "means",
    ]);

    press(tree, /^does not start with/);

    expect(rules()).toStrictEqual([
      { ...rule(["am"], "STARTS_WITH"), negated: true },
    ]);
    expect(button("does not start with")).toBeDefined();

    press(await open("does not start with"), /^contains/);

    expect(rules()).toStrictEqual([rule(["am"], "CONTAINS")]);
  });

  it("applies a value, edits it, and removes the rule when emptied", async () => {
    render(<Harness initial={[rule([])]} />);
    fireEvent.change(await openValue("Any value"), {
      target: { value: 'a, "b"' },
    });

    expect(emitted).toStrictEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(rules()).toStrictEqual([rule(['a, "b"'])]);

    await waitFor(() => {
      expect(screen.queryByRole("textbox", { name: "Title value" })).toBeNull();
    });

    fireEvent.change(await openValue('a, "b"'), { target: { value: " " } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(emitted.at(-1)).not.toHaveProperty("filtering");
  });

  it("edits the first of several values and keeps the rest", async () => {
    render(<Harness initial={[rule(["am", "rex"])]} />);
    fireEvent.change(await openValue("am, rex"), { target: { value: "amo" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(rules()).toStrictEqual([rule(["amo", "rex"])]);
  });

  it("adds another rule of the same operator after its own", async () => {
    render(<Harness initial={[rule(["am"], "CONTAINS")]} />);
    fireEvent.click(button("Title options"));
    fireEvent.click(await screen.findByRole("menuitem", { name: /another/i }));

    expect(rules()).toStrictEqual([
      rule(["am"], "CONTAINS"),
      rule([], "CONTAINS"),
    ]);
  });

  it("moves a rule onto a text attribute, keeping an operator it offers", async () => {
    render(
      <Harness
        initial={[{ field: "parity", operator: "CONTAINS", values: ["ev"] }]}
      />,
    );
    const tree = await open("Parity");

    press(tree, /^Text/);
    press(tree, /^Title/);

    expect(rules()).toStrictEqual([rule([], "CONTAINS")]);
  });

  it("moves a rule to another attribute with no values", async () => {
    render(<Harness initial={[rule(["am"])]} />);
    press(await open("Title"), /^Primes/);

    expect(rules()).toStrictEqual([
      { field: "primes", operator: "IS", values: [] },
    ]);
  });

  it("offers an attribute with filters and text both", async () => {
    render(<Harness />);
    const tree = await open("Filter");

    press(tree, /^Parity/);
    // Parity's own branch comes before the list of text-only attributes.
    fireEvent.click(
      nth(within(tree).getAllByRole("treeitem", { name: /^Text/ }), 0),
    );

    expect(rules()).toStrictEqual([
      { field: "parity", operator: "CONTAINS", values: [] },
    ]);
    expect(button("contains")).toBeDefined();
  });

  it("shows a negated operator that has no negative of its own", () => {
    render(<Harness initial={[{ ...rule(["am"]), negated: true }]} />);

    expect(button("not matches")).toBeDefined();
  });
});
