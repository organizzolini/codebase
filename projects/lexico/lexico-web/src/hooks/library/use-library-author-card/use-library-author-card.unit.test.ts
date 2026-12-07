import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLibraryAuthorCard } from "./use-library-author-card";

import type { LibraryTextRow } from "../../../components/library/library-grid/library-grid.types";

const { attributeLine, countsOf, formatYears, previewOf } = renderHook(() =>
  useLibraryAuthorCard(),
).result.current;

describe(useLibraryAuthorCard, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibraryAuthorCard());

    expect(result.current).toStrictEqual({
      attributeLine: expect.any(Function) as unknown,
      countsOf: expect.any(Function) as unknown,
      formatYears: expect.any(Function) as unknown,
      previewOf: expect.any(Function) as unknown,
    });
  });

  describe(attributeLine, () => {
    it("joins only the attributes a search matched, moving their ranges", () => {
      const row = {
        matches: [{ end: 4, field: "material", start: 0 }],
        text: {
          findSpot: null,
          inscriptionType: null,
          material: "Lead",
          province: "Roma",
        },
      } as LibraryTextRow;

      expect(attributeLine(row)).toStrictEqual({
        matches: [{ end: 4, field: "line", start: 0 }],
        value: "Lead",
      });
    });

    it("is empty when no attribute matched", () => {
      const row = {
        matches: [],
        text: { province: "Roma" },
      } as unknown as LibraryTextRow;

      expect(attributeLine(row)).toStrictEqual({ matches: [], value: "" });
    });
  });

  describe(countsOf, () => {
    it("joins the line and word counts", () => {
      expect(
        countsOf({ lineCount: 10, wordCount: 50 } as LibraryTextRow["text"]),
      ).toBe("10 lines · 50 words");
    });

    it("is empty without counts", () => {
      expect(
        countsOf({
          lineCount: null,
          wordCount: null,
        } as LibraryTextRow["text"]),
      ).toBe("");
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

  describe(previewOf, () => {
    const works = [
      { text: { title: "Aeneid" } },
      { text: { title: "Aeneid" } },
      { text: { title: "Georgics" } },
    ] as LibraryTextRow[];

    it("lists each title once", () => {
      expect(previewOf(works, 3)).toBe("Aeneid • Georgics");
    });

    it("counts the works it does not list", () => {
      expect(previewOf(works, 5)).toBe("Aeneid • Georgics • +2 more");
    });
  });
});
