import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QueryBar } from "../../query-bar";
import { CATALOG, EMPTY_QUERY, SEARCH_CATALOG } from "../../query-bar.fixtures";

import { SearchBox } from "./search-box";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog, QuerySearchWay } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const PARITY: QueryFilterRule = {
  field: "parity",
  operator: "IS",
  values: ["even"],
};

/** Three ways to search one attribute. */
const WAYS: readonly QuerySearchWay[] = [
  { field: "title", operator: "MATCHES" },
  { field: "title", operator: "STARTS_WITH" },
  { field: "title", operator: "SIMILAR_TO" },
];

/** Every query the bar handed over, in order. */
const emitted: QueryState[] = [];

// 🔐 Private Functions

/** The search box. */
function box(): HTMLInputElement {
  return screen.getByRole<HTMLInputElement>("searchbox", { name: "Search" });
}

/** The bar over a query it keeps, with a button that sorts it elsewhere. */
function Harness(
  properties: Readonly<{ catalog?: QueryCatalog; initial?: QueryState }>,
): ReactNode {
  const { catalog = SEARCH_CATALOG, initial = EMPTY_QUERY } = properties;
  const [value, setValue] = useState(initial);
  const onChange = (next: QueryState): void => {
    emitted.push(next);
    setValue(next);
  };

  return (
    <>
      <button
        onClick={() => {
          onChange({ ...value, layout: "cards" });
        }}
        type="button"
      >
        Elsewhere
      </button>
      <button
        onClick={() => {
          onChange(
            withRules(
              ...(value.filtering?.rules ?? []).filter(
                (_rule, index) => index !== 2,
              ),
            ),
          );
        }}
        type="button"
      >
        Drop second
      </button>
      <QueryBar
        catalog={catalog}
        onChange={onChange}
        value={value}
      />
    </>
  );
}

/** A rule of the box's. */
function matches(...values: string[]): QueryFilterRule {
  return { either: "search", field: "title", operator: "MATCHES", values };
}

/** The rules last handed over. */
function rules(): readonly QueryFilterRule[] | undefined {
  return emitted.at(-1)?.filtering?.rules;
}

/** Types in the box and waits out the pause. */
function search(text: string): void {
  fireEvent.change(box(), { target: { value: text } });
  act(() => {
    vi.advanceTimersByTime(300);
  });
}

/** A query with these rules. */
function withRules(...list: QueryFilterRule[]): QueryState {
  return { ...EMPTY_QUERY, filtering: { rules: list } };
}

describe(SearchBox, () => {
  beforeEach(() => {
    emitted.length = 0;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("applies its class name", () => {
    render(
      <SearchBox
        catalog={SEARCH_CATALOG}
        className="search-box"
        onChange={() => {}}
        value={EMPTY_QUERY}
        ways={WAYS.slice(0, 1)}
      />,
    );

    expect(screen.getByTestId("search-box").className).toBe("search-box");
  });

  it("is drawn above the strips only when the catalog names what it searches", () => {
    const { unmount } = render(<Harness catalog={CATALOG} />);

    expect(screen.queryByRole("searchbox")).toBeNull();

    unmount();
    render(<Harness />);

    expect(screen.getByTestId("query-bar").firstElementChild).toBe(
      screen.getByTestId("search-box"),
    );
  });

  it("writes its rule beside the others, on the first page", () => {
    render(
      <Harness
        initial={{ ...withRules(PARITY), pagination: { page: 3, size: 25 } }}
      />,
    );
    search("am");

    expect(rules()).toStrictEqual([PARITY, matches("am")]);
    expect(emitted.at(-1)?.pagination).toStrictEqual({ page: 1, size: 25 });

    search("amo");

    expect(rules()).toStrictEqual([PARITY, matches("amo")]);
  });

  it("takes no more characters than the API does", () => {
    render(<Harness />);

    expect(box().maxLength).toBe(256);
  });

  it("writes at once on Enter", () => {
    render(<Harness />);
    fireEvent.change(box(), { target: { value: "am" } });
    fireEvent.submit(box());

    expect(rules()).toStrictEqual([matches("am")]);
  });

  it.each(["", "   "])("removes the rule when emptied to %j", (text) => {
    render(<Harness initial={withRules(PARITY, matches("am"))} />);
    search(text);

    expect(rules()).toStrictEqual([PARITY]);
    expect(box().value).toBe(text);
  });

  it("hands over nothing while a blank box has no rule", () => {
    render(<Harness />);
    search("  ");

    expect(emitted).toStrictEqual([]);
  });

  it.each(["a/b", "a, b", '"a"', "amāre ", "  am"])(
    "keeps the value %j unchanged",
    (text) => {
      render(<Harness />);
      search(text);

      expect(rules()).toStrictEqual([matches(text)]);
      expect(box().value).toBe(text);
    },
  );

  it("adds a rule for each way it searches, and edits those left", () => {
    const [first, second, third] = WAYS.map((way) => ({
      either: "search",
      ...way,
      values: ["am"],
    }));

    render(
      <Harness
        catalog={{ ...SEARCH_CATALOG, search: WAYS }}
        initial={withRules(PARITY)}
      />,
    );
    search("am");

    expect(rules()).toStrictEqual([PARITY, first, second, third]);

    fireEvent.click(screen.getByRole("button", { name: "Drop second" }));
    search("amo");

    expect(rules()).toStrictEqual([
      PARITY,
      { ...first, values: ["amo"] },
      { ...third, values: ["amo"] },
    ]);

    search("");

    expect(rules()).toStrictEqual([PARITY]);

    search("rex");

    expect(rules()).toHaveLength(4);
  });

  it("leaves an alternative moved to another attribute, until it is emptied", () => {
    const moved: QueryFilterRule = { ...PARITY, either: "search" };
    const written = (text: string): QueryFilterRule => ({
      either: "search",
      field: "title",
      operator: "MATCHES",
      values: [text],
    });
    render(<Harness initial={withRules(moved, written("ros"))} />);

    expect(box().value).toBe("ros");

    fireEvent.change(box(), { target: { value: "rosa" } });
    fireEvent.submit(box());

    expect(emitted.at(-1)?.filtering?.rules).toStrictEqual([
      moved,
      written("rosa"),
    ]);

    fireEvent.change(box(), { target: { value: "" } });
    fireEvent.submit(box());

    expect(emitted.at(-1)?.filtering?.rules ?? []).toStrictEqual([]);
  });

  it("leaves alone the rules it did not write", () => {
    const { either: _either, ...own } = matches("other");

    render(<Harness initial={withRules(own, matches("am", "rex"))} />);

    expect(box().value).toBe("am");

    search("amo");

    expect(rules()).toStrictEqual([own, matches("amo", "rex")]);
  });

  it("applies pending typing to the query as it is by then", () => {
    render(<Harness />);
    fireEvent.change(box(), { target: { value: "am" } });
    fireEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(rules()).toStrictEqual([matches("am")]);
    expect(emitted.at(-1)?.layout).toBe("cards");
  });

  it.each([
    ["typing", false],
    ["Enter", true],
  ])(
    "writes what %s could not, once the filter has room",
    (_name, isEntered) => {
      const catalog = { ...SEARCH_CATALOG, limits: { filterNodes: 3 } };
      const onChange = vi.fn<(next: QueryState) => void>();
      const draw = (value: QueryState): ReactNode => (
        <SearchBox
          catalog={catalog}
          onChange={onChange}
          value={value}
          ways={WAYS.slice(0, 1)}
        />
      );
      const { rerender } = render(draw(withRules(PARITY)));
      search("am");

      if (isEntered) fireEvent.submit(box());

      expect(onChange).not.toHaveBeenCalled();

      rerender(draw(EMPTY_QUERY));
      act(() => {
        vi.advanceTimersByTime(300);
      });

      expect(onChange).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ filtering: { rules: [matches("am")] } }),
      );
      expect(screen.queryByRole("status")).toBeNull();
    },
  );

  it.each([[[]], [["  "]]])(
    "keeps a rule with no value, %j, on Enter in the empty box",
    (values) => {
      render(<Harness initial={withRules(PARITY, matches(...values))} />);
      fireEvent.submit(box());

      expect(emitted).toStrictEqual([]);
    },
  );

  it.each([
    ["am", "am"],
    ["am", "rex"],
  ])("removes the whole rule when %j and %j are emptied", (...values) => {
    render(<Harness initial={withRules(PARITY, matches(...values))} />);
    search("");
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(emitted).toHaveLength(1);
    expect(rules()).toStrictEqual([PARITY]);
    expect(box().value).toBe("");
  });

  it("skips blank values", () => {
    render(<Harness initial={withRules(matches(" ", "am", "", "rex"))} />);

    expect(box().value).toBe("am");

    search("amo");

    expect(rules()).toStrictEqual([matches("amo", "rex")]);
  });

  it("says why it cannot add a rule past the filter cap", () => {
    render(
      <Harness
        catalog={{ ...SEARCH_CATALOG, limits: { filterNodes: 3 } }}
        initial={withRules(PARITY)}
      />,
    );
    search("am");

    expect(emitted).toStrictEqual([]);
    expect(screen.getByRole("status").textContent).toBe(
      "Filter limit reached: 3 parts.",
    );
  });

  it("keeps what is typed before it knows how to search, and then searches for it", () => {
    vi.useFakeTimers();
    const waiting = { ...SEARCH_CATALOG, search: [] };
    const { rerender } = render(<Harness catalog={waiting} />);

    fireEvent.change(box(), { target: { value: "amo" } });
    fireEvent.submit(box());
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(emitted).toHaveLength(0);

    rerender(<Harness catalog={{ ...SEARCH_CATALOG, search: WAYS }} />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(box().value).toBe("amo");
    expect(emitted.at(-1)?.filtering?.rules).toHaveLength(WAYS.length);
  });
});
