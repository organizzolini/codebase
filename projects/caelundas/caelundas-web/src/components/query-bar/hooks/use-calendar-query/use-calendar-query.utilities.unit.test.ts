import { describe, expect, it } from "vitest";

import { filterRule } from "../../../../../testing/event-filters";
import { calendarSearchSchema } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";
import { findViewSlug, listKnownViews } from "./use-calendar-query.utilities";

import type { ViewSearch } from "./hooks/use-calendar-catalog/use-calendar-catalog.types";

describe("calendar query rules", () => {
  describe(findViewSlug, () => {
    it.each(VIEWS)("reads the $id view back from its own link", (view) => {
      const read = calendarSearchSchema.parse(
        structuredClone({ ...view.search }),
      );

      expect(findViewSlug({ ...read, views: VIEWS })).toBe(view.id);
    });

    it("takes an alternative for no view's rules", () => {
      const [signs] = VIEWS;
      const rules = signs?.search.filtering?.rules ?? [];

      expect(
        findViewSlug({
          ...signs?.search,
          filtering: {
            rules: rules.map((rule) => ({ ...rule, either: "or-1" })),
          },
          views: VIEWS,
        }),
      ).toBeUndefined();
    });
  });

  describe(listKnownViews, () => {
    const view = (
      known: readonly string[],
      id: string,
    ): undefined | ViewSearch =>
      listKnownViews(new Set(known)).find((entry) => entry.id === id)?.search;

    it("keeps only the view of every event on an empty database", () => {
      expect(listKnownViews(new Set()).map(({ id }) => id)).toStrictEqual([
        "all-events",
      ]);
    });

    it("names only the attributes there are", () => {
      expect(
        view(
          [
            "body",
            "event-subtype",
            "event-subtype-sign-transit",
            "sign",
            "sign-portion",
            "sign-portion-whole",
          ],
          "signs",
        ),
      ).toStrictEqual({
        // No moment carries Boundary, so none needs omitting.
        filtering: {
          rules: [
            filterRule("event-subtype", "IS", ["event-subtype-sign-transit"]),
            filterRule("sign-portion", "IS", ["sign-portion-whole"]),
          ],
        },
        grouping: { levels: ["sign", "body"] },
        sorting: {
          levels: [
            { field: "sign", order: "ASCENDING" },
            { field: "body", order: "ASCENDING" },
          ],
        },
      });
    });

    it("leaves out a view that could show nothing", () => {
      expect(view(["sign"], "signs")).toBeUndefined();
      expect(view(["eclipse_solar"], "eclipses")).toBeUndefined();
    });

    it("changes nothing when the database has every attribute", () => {
      const known = new Set(
        VIEWS.flatMap(({ search }) => [
          ...(search.filtering?.rules ?? []).flatMap(({ field, values }) => [
            field,
            ...values.map(String),
          ]),
          ...(search.grouping?.levels ?? []),
          ...(search.sorting?.levels ?? []).map(({ field }) => field),
        ]),
      );

      expect(
        listKnownViews(known).map(({ id, search }) => [id, search]),
      ).toStrictEqual(VIEWS.map(({ id, search }) => [id, search]));
    });
  });
});
