import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useReaderLines } from "./use-reader-lines";

import type { ReaderText } from "../../../components/reader/reader-lines/reader-lines.types";

const { describeOrigin, textDraft } = renderHook(() => useReaderLines()).result
  .current;

const BOOK = {
  author: { name: "Vergil" },
  parentText: { slug: "vergil-aeneid", title: "Aeneid" },
  slug: "vergil-aeneid-1",
  title: "Book 1",
} as ReaderText;

describe(useReaderLines, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useReaderLines());

    expect(result.current).toStrictEqual({
      describeOrigin: expect.any(Function) as unknown,
      textDraft: expect.any(Function) as unknown,
    });
  });

  describe(describeOrigin, () => {
    it("names the parent work before the text", () => {
      expect(describeOrigin(BOOK)).toBe("Aeneid, Book 1");
    });

    it("names a text without a parent by its own title", () => {
      expect(describeOrigin({ ...BOOK, parentText: null })).toBe("Book 1");
    });
  });

  describe(textDraft, () => {
    it("keeps the slug, the author, and the title with its parent work", () => {
      expect(textDraft(BOOK)).toStrictEqual({
        authorName: "Vergil",
        slug: "vergil-aeneid-1",
        title: "Aeneid, Book 1",
      });
    });
  });
});
