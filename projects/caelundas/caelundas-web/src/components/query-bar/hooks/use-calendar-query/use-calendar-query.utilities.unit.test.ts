import { describe, expect, it } from "vitest";

import { dateRule, filterRule } from "../../../../../testing/event-filters";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";
import { listKnownViews, toKnownView } from "./use-calendar-query.utilities";

import type { ViewSearch } from "./hooks/use-calendar-catalog/use-calendar-catalog.types";

/** Attributes holding nothing but these keys. */
function toValuedAttributes(
  keys: Iterable<string>,
): Parameters<typeof listKnownViews>[0] {
  return Array.from(keys, (id) => ({ id, isDerived: false, values: [] }));
}

describe("calendar query rules", () => {
  describe(listKnownViews, () => {
    const view = (
      known: readonly string[],
      id: string,
    ): undefined | ViewSearch =>
      listKnownViews(toValuedAttributes(known)).find((entry) => entry.id === id)
        ?.search;

    it("keeps only the view of every event on an empty database", () => {
      expect(listKnownViews([]).map(({ id }) => id)).toStrictEqual([
        "all-events",
      ]);
    });

    it("names only the attributes there are", () => {
      expect(
        view(
          [
            "body",
            "event-type",
            "event-type-sign",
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
            filterRule("event-type", "IS", ["event-type-sign"]),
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
      const known = new Set(
        VIEWS.flatMap(({ search }) => [
          ...(search.filtering?.rules ?? []).flatMap(({ field, values }) => [
            field,
            ...values.map(String),
          ]),
          ...(search.grouping?.facets ?? []),
          ...(search.sorting?.facets ?? []).map(({ field }) => field),
        ]),
      );

      expect(
        listKnownViews(toValuedAttributes(known)).map(({ id, search }) => [
          id,
          search,
        ]),
      ).toStrictEqual(VIEWS.map(({ id, search }) => [id, search]));
    });
  });

  describe(toKnownView, () => {
    const signs = VIEWS.find(({ id }) => id === "signs")?.search ?? {};

    it("leaves a link that is no view, and a view the database has whole", () => {
      const everything = new Set<string>();

      for (const { field, values } of signs.filtering?.rules ?? []) {
        everything.add(field);
        for (const value of values) everything.add(value);
      }

      for (const facet of signs.grouping?.facets ?? []) everything.add(facet);

      expect(
        toKnownView(signs, toValuedAttributes(everything)),
      ).toBeUndefined();
      expect(
        toKnownView({ grouping: { facets: ["sign"] } }, toValuedAttributes([])),
      ).toBeUndefined();
    });

    it("keeps of a view what the database has, and the link's days", () => {
      const days = dateRule("2026-03-01");

      expect(
        toKnownView(
          {
            ...signs,
            filtering: { rules: [days, ...(signs.filtering?.rules ?? [])] },
          },
          toValuedAttributes(["body", "event-type", "event-type-sign"]),
        ),
      ).toStrictEqual({
        filtering: { rules: [days] },
        grouping: undefined,
        sorting: undefined,
      });
    });

    it("keeps no key of a view the database has nothing of", () => {
      expect(toKnownView(signs, toValuedAttributes([]))).toStrictEqual({
        filtering: undefined,
        grouping: undefined,
        sorting: undefined,
      });
    });
  });
});
