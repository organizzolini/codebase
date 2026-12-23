import { describe, expect, it } from "vitest";

import { FIELDS } from "@codebase/enumerrans-core";

import {
  fieldsOf,
  fieldValuesOf,
  selectionOf,
  tagsOf,
} from "./numbers.utilities";

describe("enumerrans-api numbers", () => {
  describe(fieldsOf, () => {
    it("is every field when none are named", () => {
      expect(fieldsOf(undefined)).toBe(FIELDS);
    });

    it("keeps the named fields in the catalog's order", () => {
      expect(
        fieldsOf(["divisor-sum", "aliquot-sum"]).map(({ slug }) => slug),
      ).toStrictEqual(
        FIELDS.map(({ slug }) => slug).filter((slug) =>
          ["aliquot-sum", "divisor-sum"].includes(slug),
        ),
      );
    });

    it("is none when none are selected", () => {
      expect(fieldsOf([])).toStrictEqual([]);
    });

    it("names an unknown field NOT_FOUND", () => {
      expect(() => fieldsOf(["no-such-field"])).toThrow(/no-such-field/);
    });
  });

  describe(tagsOf, () => {
    it("is every tag a number carries when none are named", () => {
      expect(tagsOf(undefined)).toStrictEqual({ carried: null, children: [] });
    });

    it("asks a tag with no children only whether it is carried", () => {
      expect(tagsOf(["perfect", "aliquot"])).toStrictEqual({
        carried: ["perfect", "aliquot"],
        children: [],
      });
    });

    it("adds the children of a branch that is a column", () => {
      expect(tagsOf(["abundant"])).toStrictEqual({
        carried: ["abundant"],
        children: ["primitive-abundant", "weird"],
      });
    });

    it("names an unknown tag NOT_FOUND", () => {
      expect(() => tagsOf(["no-such-tag"])).toThrow(/no-such-tag/);
    });
  });

  describe(selectionOf, () => {
    it("selects nothing in particular when a query names no selection", () => {
      expect(selectionOf(undefined)).toStrictEqual({});
    });

    it("sorts attributes into fields and tags", () => {
      expect(
        selectionOf({ attributes: ["divisor-sum", "abundance", "prime"] }),
      ).toStrictEqual({
        fields: ["divisor-sum"],
        tags: ["abundance", "prime"],
      });
    });

    it.each([
      "no-such-attribute",
      "number-tens",
      "divisor-count-by-10",
      "perfection-family",
    ])("names %s, which selects nothing, NOT_FOUND", (slug) => {
      expect(() => selectionOf({ attributes: [slug] })).toThrow(slug);
    });
  });

  describe(fieldValuesOf, () => {
    it("reads each field's column as a number, null staying null", () => {
      expect(
        fieldValuesOf(
          { aliquot_length: null, divisor_sum: "28" },
          fieldsOf(["divisor-sum", "aliquot-length"]),
        ),
      ).toStrictEqual([
        { slug: "aliquot-length", value: null },
        { slug: "divisor-sum", value: 28 },
      ]);
    });
  });
});
