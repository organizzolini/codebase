import { describe, expect, it } from "vitest";

import {
  headingOptionsOf,
  notFound,
  refusalOf,
} from "./dictionary-filter-sql.utilities";

describe("dictionary filter SQL utilities", () => {
  describe(headingOptionsOf, () => {
    it("lists an attribute's options with other last", () => {
      expect(headingOptionsOf("degree").map(({ slug }) => slug)).toStrictEqual([
        "positive",
        "comparative",
        "superlative",
        "other",
      ]);
    });

    it("lists none for an attribute without options", () => {
      expect(headingOptionsOf("lemma")).toStrictEqual([]);
    });
  });

  describe(refusalOf, () => {
    const missing = notFound("group or filter", "shade");

    it("blames the query for a known slug used wrongly", () => {
      expect(refusalOf("gender", "misused", missing)).toMatchObject({
        extensions: { code: "BAD_USER_INPUT" },
        message: "misused",
      });
    });

    it("keeps what is missing for an unknown slug", () => {
      expect(refusalOf("shade", "misused", missing)).toBe(missing);
    });
  });
});
