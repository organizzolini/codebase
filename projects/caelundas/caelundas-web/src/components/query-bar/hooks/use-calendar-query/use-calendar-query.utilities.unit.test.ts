import { describe, expect, it } from "vitest";

import { filterRule } from "../../../../../testing/event-filters";

import { toLinkRules, toQueryRules } from "./use-calendar-query.utilities";

const LINK = [
  filterRule("body", "IS_ANY_OF", ["body_luminary_sun"]),
  filterRule("sign", "IS_NONE_OF", ["sign_zodiac_aries"]),
  filterRule("text", "NOT_CONTAINS", ["ingress"]),
  filterRule("hour", "NOT_BETWEEN", [2, 4]),
];

describe("calendar query rules", () => {
  describe(toQueryRules, () => {
    it("holds a 'none of' and a 'does not contain' as negated", () => {
      expect(toQueryRules(LINK)).toStrictEqual([
        { field: "body", operator: "IS", values: ["body_luminary_sun"] },
        {
          field: "sign",
          negated: true,
          operator: "IS",
          values: ["sign_zodiac_aries"],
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
});
