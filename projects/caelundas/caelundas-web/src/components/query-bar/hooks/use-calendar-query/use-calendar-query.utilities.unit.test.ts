import { describe, expect, it } from "vitest";

import {
  dateRule,
  excludingRule,
  filterRule,
} from "../../../../../testing/event-filters";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";
import { listKnownViews, toCompleteLink } from "./use-calendar-query.utilities";

import type { ViewSearch } from "./hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { RequiredFilter } from "@codebase/presentation";

/** Attributes holding nothing but these keys. */
function toValuedAttributes(
  keys: Iterable<string>,
): Parameters<typeof listKnownViews>[0] {
  return Array.from(keys, (id) => ({ id, isDerived: false, values: [] }));
}

/** The body, required and starting on the Sun and the Moon. */
const BODY: RequiredFilter = {
  defaultFilter: { operator: "IS", values: ["body-sun", "body-moon"] },
  isFilteringRequired: true,
  slug: "body",
};
const LUMINARIES = filterRule("body", "IS", ["body-sun", "body-moon"]);

/** Every attribute the views name. */
const VIEW_KEYS = new Set(
  VIEWS.flatMap(({ search }) => [
    ...(search.filtering?.rules ?? []).flatMap(({ field, values }) => [
      field,
      ...values.map(String),
    ]),
    ...(search.grouping?.facets ?? []),
    ...(search.sorting?.facets ?? []).map(({ field }) => field),
  ]),
);

describe("calendar query rules", () => {
  describe(listKnownViews, () => {
    const view = (
      known: readonly string[],
      id: string,
    ): undefined | ViewSearch =>
      listKnownViews(toValuedAttributes(known), []).find(
        (entry) => entry.id === id,
      )?.search;

    it("keeps only the view of every event on an empty database", () => {
      expect(listKnownViews([], []).map(({ id }) => id)).toStrictEqual([
        "all-events",
      ]);
    });

    it("names only the attributes there are", () => {
      expect(
        view(
          [
            "body",
            "kind",
            "kind-sign",
            "sign",
            "sign-portion",
            "sign-portion-whole-sign",
          ],
          "signs",
        ),
      ).toStrictEqual({
        // No moment carries Boundary, so none needs omitting.
        filtering: {
          rules: [
            filterRule("kind", "IS", ["kind-sign"]),
            filterRule("sign-portion", "IS", ["sign-portion-whole-sign"]),
          ],
        },
        grouping: { facets: ["sign", "body"] },
        sorting: {
          facets: [
            { field: "sign", order: "ASCENDING" },
            { field: "body", order: "ASCENDING" },
          ],
        },
      });
    });

    it("leaves out a view that could show nothing", () => {
      expect(view(["sign"], "signs")).toBeUndefined();
      expect(view(["eclipse-type"], "eclipses")).toBeUndefined();
    });

    it("changes nothing when the database has every attribute", () => {
      expect(
        listKnownViews(toValuedAttributes(VIEW_KEYS), []).map(
          ({ id, search }) => [id, search],
        ),
      ).toStrictEqual(VIEWS.map(({ id, search }) => [id, search]));
    });

    it("starts each view on the required bodies, but one with a rule on them", () => {
      const bodies = listKnownViews(toValuedAttributes(VIEW_KEYS), [BODY]).map(
        ({ id, search }) => [
          id,
          search.filtering?.rules.filter(({ field }) => field === "body"),
        ],
      );

      expect(bodies).toStrictEqual(
        VIEWS.map(({ id }) => [
          id,
          id === "aspects"
            ? [excludingRule("body", "IS", ["body-moon"])]
            : [LUMINARIES],
        ]),
      );
    });
  });

  describe(toCompleteLink, () => {
    const signs = VIEWS.find(({ id }) => id === "signs")?.search ?? {};

    it("leaves a link that is no view, and a view the database has whole", () => {
      const everything = new Set<string>();

      for (const { field, values } of signs.filtering?.rules ?? []) {
        everything.add(field);
        for (const value of values) everything.add(value);
      }

      for (const facet of signs.grouping?.facets ?? []) everything.add(facet);

      expect(
        toCompleteLink(signs, toValuedAttributes(everything), []),
      ).toBeUndefined();
      expect(
        toCompleteLink(
          { grouping: { facets: ["sign"] } },
          toValuedAttributes([]),
          [],
        ),
      ).toBeUndefined();
    });

    it("keeps of a view what the database has, and the link's days", () => {
      const days = dateRule("2026-03-01");

      expect(
        toCompleteLink(
          {
            ...signs,
            filtering: { rules: [days, ...(signs.filtering?.rules ?? [])] },
          },
          toValuedAttributes(["body", "kind", "kind-sign"]),
          [],
        ),
      ).toStrictEqual({
        filtering: { rules: [days] },
        grouping: undefined,
        sorting: undefined,
      });
    });

    it("adds the required bodies to a view, after the link's days", () => {
      const days = dateRule("2026-03-01");

      expect(
        toCompleteLink(
          { filtering: { rules: [days] } },
          toValuedAttributes(VIEW_KEYS),
          [BODY],
        )?.filtering,
      ).toStrictEqual({ rules: [days, LUMINARIES] });
      expect(
        toCompleteLink(signs, toValuedAttributes(VIEW_KEYS), [BODY])?.filtering
          ?.rules,
      ).toStrictEqual([LUMINARIES, ...(signs.filtering?.rules ?? [])]);
    });

    it("keeps a link's days whole, as no view has an empty grouping", () => {
      expect(
        toCompleteLink(
          { grouping: { facets: [] } },
          toValuedAttributes(VIEW_KEYS),
          [BODY],
        ),
      ).toStrictEqual({ filtering: { rules: [LUMINARIES] } });
    });

    it("adds only the required bodies to a link that is no view", () => {
      const sign = filterRule("sign", "IS", ["sign-aries"]);
      const link = { filtering: { rules: [sign] } };

      expect(
        toCompleteLink(link, toValuedAttributes([]), [BODY]),
      ).toStrictEqual({
        filtering: { rules: [LUMINARIES, sign] },
      });
    });

    it.each([
      ["another body", filterRule("body", "IS", ["body-mars"])],
      ["any body", filterRule("body", "ANY", [])],
      ["all but one", excludingRule("body", "IS", ["body-moon"])],
    ])("leaves a link that filters by %s", (_, rule) => {
      expect(
        toCompleteLink(
          { filtering: { rules: [rule] } },
          toValuedAttributes([]),
          [BODY],
        ),
      ).toBeUndefined();
    });

    it("keeps no key of a view the database has nothing of", () => {
      expect(toCompleteLink(signs, toValuedAttributes([]), [])).toStrictEqual({
        filtering: undefined,
        grouping: undefined,
        sorting: undefined,
      });
    });
  });
});
