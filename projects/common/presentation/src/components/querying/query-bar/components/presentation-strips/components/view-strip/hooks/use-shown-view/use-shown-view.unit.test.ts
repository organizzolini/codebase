import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useQuerySlices } from "../../../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { useMenuKeys } from "../../../../../../../query-menu-tree/hooks/use-menu-keys/use-menu-keys";
import {
  EMPTY_QUERY,
  FULL_QUERY,
  REQUIRED_CATALOG,
  ROWS,
} from "../../../../../../query-bar.fixtures";

import { useShownView } from "./use-shown-view";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalogOption } from "../../../../../../query-bar.types";

const { findRequired } = renderHook(() => useQuerySlices()).result.current;
const {
  findMatchingView,
  toLinkedViews: toLinkedViewsWith,
  toShownView: toShownViewWith,
  toViewed,
} = renderHook(() => useShownView()).result.current;
const { isModified } = renderHook(() => useMenuKeys()).result.current;

const toLinkedViews = (
  value: Parameters<typeof toLinkedViewsWith>[0],
  views: Parameters<typeof toLinkedViewsWith>[1],
  linking: Omit<Parameters<typeof toLinkedViewsWith>[2], "isModified">,
): ReturnType<typeof toLinkedViewsWith> =>
  toLinkedViewsWith(value, views, { ...linking, isModified });

const toShownView = (
  views: Parameters<typeof toShownViewWith>[0],
  value: Parameters<typeof toShownViewWith>[1],
  required: Parameters<typeof toShownViewWith>[2]["required"],
): ReturnType<typeof toShownViewWith> =>
  toShownViewWith(views, value, { findOption, required });

// 🔐 Private Constants

const VIEW: QueryCatalogOption = {
  name: "Overview",
  query: {
    display: ["notes"],
    sorting: { facets: [{ field: "digits", order: "ASCENDING" }] },
  },
  slug: "overview",
};

/** No rule meets a required filter. */
const NONE: ReadonlySet<QueryFilterRule> = new Set();

const EVEN: QueryFilterRule = {
  field: "parity",
  operator: "IS",
  values: ["even"],
};

/** A view that filters, over a catalog that requires Rows. */
const EVENS: QueryCatalogOption = {
  name: "Evens",
  query: { filtering: { rules: [EVEN] } },
  slug: "evens",
};

const OTHER_ROWS: QueryFilterRule = { ...ROWS, values: ["5"] };

const VIEWED: QueryState = {
  ...EMPTY_QUERY,
  ...VIEW.query,
  viewing: { view: "overview" },
};
const { findOption, setSlice } = renderHook(() => useQueryCatalog()).result
  .current;

describe("view strip utilities", () => {
  describe("toShownView", () => {
    it("keeps the view while the query matches it, whatever the page", () => {
      expect(
        toShownView(
          [VIEW],
          {
            ...VIEWED,
            pagination: { page: 2, size: 25 },
          },
          NONE,
        ),
      ).toBe("overview");
    });

    it.each<Partial<QueryState>>([
      { display: [] },
      { grouping: { facets: ["parity"] } },
      { sorting: undefined },
      { sorting: { facets: [{ field: "digits", order: "DESCENDING" }] } },
    ])("drops it once %j", (change) => {
      expect(
        toShownView([VIEW], { ...VIEWED, ...change }, NONE),
      ).toBeUndefined();
    });

    it("keeps a view that says nothing of what it sets", () => {
      expect(
        toShownView([{ name: "Plain", slug: "overview" }], FULL_QUERY, NONE),
      ).toBe("overview");
      expect(toShownView([VIEW], EMPTY_QUERY, NONE)).toBeUndefined();
    });
  });

  describe("findMatchingView", () => {
    it("finds the first view the query draws, whether or not it was picked", () => {
      const { viewing: _viewing, ...drawn } = VIEWED;
      const copy = { ...VIEW, slug: "copy" };

      expect(findMatchingView([EVENS, VIEW, copy], drawn)).toBe("overview");
    });

    it("finds none for another query, or a view that sets nothing", () => {
      const plain = { name: "Plain", slug: "plain" };

      expect(findMatchingView([plain, EVENS], VIEWED)).toBeUndefined();
    });
  });

  describe(toViewed, () => {
    it("replaces the filter, group and sort with the view's", () => {
      expect(toViewed(FULL_QUERY, VIEW, NONE)).toStrictEqual({
        display: ["notes"],
        layout: "table",
        pagination: FULL_QUERY.pagination,
        selecting: FULL_QUERY.selecting,
        sorting: VIEW.query?.sorting,
        viewing: FULL_QUERY.viewing,
      });
      expect(toViewed(FULL_QUERY, undefined, NONE)).toBe(FULL_QUERY);
    });
  });

  describe("toLinkedViews", () => {
    it("links the views nested beneath one too", () => {
      const nested = { children: [VIEW], name: "All", slug: "all" };
      const [linked] = toLinkedViews(EMPTY_QUERY, [nested], {
        required: NONE,
        setSlice,
        toHref: (next) => `?view=${next.viewing?.view ?? ""}`,
      });

      expect(linked?.children?.[0]).toMatchObject({
        node: {
          render: { props: { toHref: expect.any(Function) as unknown } },
        },
      });
    });
  });

  describe("a required filter", () => {
    const value: QueryState = {
      ...EMPTY_QUERY,
      filtering: { rules: [OTHER_ROWS, { ...EVEN, values: ["odd"] }] },
    };

    it("stays through a picked view, which replaces the rest", () => {
      expect(
        toViewed(value, EVENS, new Set([OTHER_ROWS])).filtering?.rules,
      ).toStrictEqual([OTHER_ROWS, EVEN]);
    });

    it("gives way to the view's own rule on it", () => {
      const view = {
        ...EVENS,
        query: { filtering: { rules: [ROWS, EVEN] } },
      };
      const { filtering } = toViewed(value, view, new Set([OTHER_ROWS]));

      expect(filtering?.rules).toStrictEqual([ROWS, EVEN]);
      expect(
        toShownView(
          [view],
          { ...value, filtering, viewing: { view: "evens" } },
          new Set([ROWS]),
        ),
      ).toBe("evens");
      expect(
        toShownView(
          [view],
          {
            ...value,
            filtering: { rules: [OTHER_ROWS, EVEN] },
            viewing: { view: "evens" },
          },
          new Set([OTHER_ROWS]),
        ),
      ).toBeUndefined();
    });

    it("stays through a view that sets no filter", () => {
      const view = { ...EVENS, query: { display: ["notes"] } };

      expect(
        toViewed(value, view, new Set([OTHER_ROWS])).filtering?.rules,
      ).toStrictEqual([OTHER_ROWS]);
    });

    it.each<[string, readonly QueryFilterRule[], string | undefined]>([
      ["only the required rule differs", [OTHER_ROWS, EVEN], "evens"],
      ["another rule is gone", [OTHER_ROWS], undefined],
      [
        "it is an alternative",
        [{ ...OTHER_ROWS, either: "search" }, EVEN],
        undefined,
      ],
    ])("shows the view or not when %s", (_case, rules, shown) => {
      const value: QueryState = {
        ...EMPTY_QUERY,
        filtering: { rules },
        viewing: { view: "evens" },
      };
      const { required } = findRequired(rules, REQUIRED_CATALOG);

      expect(toShownView([EVENS], value, required)).toBe(shown);
    });
  });
});
