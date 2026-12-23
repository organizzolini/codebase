import { describe, expect, it } from "vitest";

import { EMPTY_QUERY, FULL_QUERY } from "../../query-bar.fixtures";

import { toLinkedViews, toShownView, toViewed } from "./view-strip.utilities";

import type { QueryCatalogOption, QueryState } from "../../query-bar.types";

// 🔐 Private Constants

const VIEW: QueryCatalogOption = {
  name: "Overview",
  query: {
    display: ["notes"],
    sorting: { levels: [{ field: "digits", order: "ASCENDING" }] },
  },
  slug: "overview",
};

const VIEWED: QueryState = {
  ...EMPTY_QUERY,
  ...VIEW.query,
  viewing: { view: "overview" },
};

describe("view strip utilities", () => {
  describe(toShownView, () => {
    it("keeps the view while the query matches it, whatever the page", () => {
      expect(
        toShownView([VIEW], {
          ...VIEWED,
          pagination: { page: 2, size: 25 },
        }),
      ).toBe("overview");
    });

    it.each<Partial<QueryState>>([
      { display: [] },
      { grouping: { levels: [["parity"]] } },
      { sorting: undefined },
      { sorting: { levels: [{ field: "digits", order: "DESCENDING" }] } },
    ])("drops it once %j", (change) => {
      expect(toShownView([VIEW], { ...VIEWED, ...change })).toBeUndefined();
    });

    it("keeps a view that says nothing of what it sets", () => {
      expect(
        toShownView([{ name: "Plain", slug: "overview" }], FULL_QUERY),
      ).toBe("overview");
      expect(toShownView([VIEW], EMPTY_QUERY)).toBeUndefined();
    });
  });

  describe(toViewed, () => {
    it("replaces the filter, group and sort with the view's", () => {
      expect(toViewed(FULL_QUERY, VIEW)).toStrictEqual({
        display: ["notes"],
        layout: "table",
        pagination: FULL_QUERY.pagination,
        selecting: FULL_QUERY.selecting,
        sorting: VIEW.query?.sorting,
        viewing: FULL_QUERY.viewing,
      });
      expect(toViewed(FULL_QUERY, undefined)).toBe(FULL_QUERY);
    });
  });

  describe(toLinkedViews, () => {
    it("links the views nested beneath one too", () => {
      const nested = { children: [VIEW], name: "All", slug: "all" };
      const [linked] = toLinkedViews(
        EMPTY_QUERY,
        [nested],
        (next) => `?view=${next.viewing?.view ?? ""}`,
      );

      expect(linked?.children?.[0]).toMatchObject({
        node: { render: { props: { href: "?view=overview" } } },
      });
    });
  });
});
