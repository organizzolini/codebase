import { describe, expect, it } from "vitest";

import { filterRule } from "../../../../../testing/event-filters";

import { VIEWS } from "./hooks/use-calendar-catalog/calendar-views.constants";
import {
  listKnownViews,
  toLinkRules,
  toQueryRules,
} from "./use-calendar-query.utilities";

import type { ViewSearch } from "./hooks/use-calendar-catalog/use-calendar-catalog.types";

const LINK = [
  filterRule("body", "IS_ANY_OF", ["body-sun"]),
  filterRule("sign", "IS_NONE_OF", ["sign-aries"]),
  filterRule("text", "NOT_CONTAINS", ["ingress"]),
  filterRule("hour", "NOT_BETWEEN", [2, 4]),
];

describe("calendar query rules", () => {
  describe(toQueryRules, () => {
    it("holds a 'none of' and a 'does not contain' as negated", () => {
      expect(toQueryRules(LINK)).toStrictEqual([
        { field: "body", operator: "IS", values: ["body-sun"] },
        {
          field: "sign",
          negated: true,
          operator: "IS",
          values: ["sign-aries"],
        },
        {
          field: "text",
          negated: true,
          operator: "CONTAINS",
          values: ["ingress"],
        },
        { field: "hour", operator: "NOT_BETWEEN", values: ["2", "4"] },
      ]);
    });
  });

  describe(toLinkRules, () => {
    it("writes the shared rules back as the link spells them", () => {
      expect(toLinkRules(toQueryRules(LINK))).toStrictEqual(LINK);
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
        filter: [
          filterRule("event-subtype", "IS_ANY_OF", [
            "event-subtype-sign-transit",
          ]),
          filterRule("sign-portion", "IS_ANY_OF", ["sign-portion-whole"]),
        ],
        group: [["sign"], ["body"]],
        sort: [
          { field: "sign", order: "ASCENDING" },
          { field: "body", order: "ASCENDING" },
        ],
      });
    });

    it("leaves out a view that could show nothing", () => {
      expect(view(["sign"], "signs")).toBeUndefined();
      expect(view(["eclipse_solar"], "eclipses")).toBeUndefined();
    });

    it("changes nothing when the database has every attribute", () => {
      const known = new Set(
        VIEWS.flatMap(({ search }) => [
          ...(search.filter ?? []).flatMap(({ field, values }) => [
            field,
            ...values.map(String),
          ]),
          ...(search.group ?? []).flat(),
          ...(search.sort ?? []).map(({ field }) => field),
        ]),
      );

      expect(
        listKnownViews(known).map(({ id, search }) => [id, search]),
      ).toStrictEqual(VIEWS.map(({ id, search }) => [id, search]));
    });
  });

  describe("the spelling of a rule", () => {
    it.each([
      [true, "NOT_CONTAINS"],
      [false, "CONTAINS"],
    ])("writes a text rule negated %s as %s", (negated, operator) => {
      expect(
        toLinkRules([
          { field: "text", negated, operator: "CONTAINS", values: ["a"] },
        ]),
      ).toStrictEqual([filterRule("text", operator as never, ["a"])]);
    });
  });
});
