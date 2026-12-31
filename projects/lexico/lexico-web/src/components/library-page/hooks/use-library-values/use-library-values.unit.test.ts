import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LIBRARY_ATTRIBUTES } from "../../../../../testing/library-api";
import { toLibraryCatalog } from "../../library-page.utilities";

import { useLibraryValues } from "./use-library-values";

const { attributes } = toLibraryCatalog(LIBRARY_ATTRIBUTES);
const { findMatches, formatYears, toValueText } = renderHook(() =>
  useLibraryValues(),
).result.current;

describe(useLibraryValues, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibraryValues());

    expect(result.current).toStrictEqual({
      findMatches: expect.any(Function) as unknown,
      formatYears: expect.any(Function) as unknown,
      toValueText: expect.any(Function) as unknown,
    });
  });

  describe(formatYears, () => {
    it("writes BCE for negative years and CE for the rest", () => {
      expect(formatYears(-70, 19)).toBe("70 BCE–19 CE");
    });

    it("leaves out an unknown year", () => {
      expect(formatYears(null, 19)).toBe("19 CE");
      expect(formatYears(null, null)).toBe("");
    });
  });

  describe(toValueText, () => {
    it.each([
      [
        "a category by its name",
        "province",
        ["latium-et-campania"],
        "Latium et Campania",
      ],
      ["a text as it is", "author-full-name", ["2020-01-01"], "2020-01-01"],
      ["a number", "word-count", ["12345"], "12345"],
      ["two years", "author-years", ["-106", "-43"], "106 BCE–43 BCE"],
      ["the one year known of two", "author-years", ["", "17"], "17 CE"],
      ["two unknown years as nothing", "author-years", ["", ""], ""],
      ["nothing known as nothing", "era", [], ""],
      ["a missing number as nothing", "word-count", [], ""],
      ["a value newer than the catalog by its slug", "era", ["late"], "late"],
    ])("words %s", (_, slug, values, text) => {
      expect(toValueText({ slug, values }, attributes)).toBe(text);
    });
  });

  describe(findMatches, () => {
    it("finds every place of a search, in any case and trimmed", () => {
      expect(
        findMatches("author", "Cicero, cIcero", [" CICERO "]),
      ).toStrictEqual([
        { end: 6, field: "author", start: 0 },
        { end: 14, field: "author", start: 8 },
      ]);
    });

    it("takes a search as it is written, not as a pattern", () => {
      expect(findMatches("author", "M. Tullius (Cicero)", ["."])).toStrictEqual(
        [{ end: 2, field: "author", start: 1 }],
      );
      expect(findMatches("author", "Marcus", ["m.r"])).toStrictEqual([]);
    });

    it("finds several searches, and nothing for a blank one", () => {
      expect(findMatches("author", "Ovid", ["o", "d", "  "])).toStrictEqual([
        { end: 1, field: "author", start: 0 },
        { end: 4, field: "author", start: 3 },
      ]);
    });

    it.each(["author-full-name", "work", "province"])(
      "looks in a heading's %s",
      (field) => {
        expect(findMatches(field, "Roma", ["rom"])).toStrictEqual([
          { end: 3, field, start: 0 },
        ]);
      },
    );

    it("marks nothing in what a search does not look in", () => {
      expect(findMatches("era", "Classical", ["class"])).toStrictEqual([]);
    });
  });
});
