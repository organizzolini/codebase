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
    it("is undefined, meaning every tag, when none are named", () => {
      expect(tagsOf(undefined)).toBeUndefined();
    });

    it("is the set of the named tags", () => {
      expect(tagsOf(["prime", "composite"])).toStrictEqual(
        new Set(["composite", "prime"]),
      );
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

    it.each(["no-such-attribute", "number-tens", "touchable"])(
      "names %s, which selects nothing, NOT_FOUND",
      (slug) => {
        expect(() => selectionOf({ attributes: [slug] })).toThrow(slug);
      },
    );
  });

  describe("tags the catalog does not serve", () => {
    it.each(["magnitude-1-10", "touchable", "perfection", "perfection-family"])(
      "names %s NOT_FOUND",
      (slug) => {
        expect(() => tagsOf([slug])).toThrow(slug);
      },
    );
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
