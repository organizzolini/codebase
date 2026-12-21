import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  LibrarySortDirection,
  LibrarySortField,
} from "../../../../../../../../graphql/generated/operations";

import { useLibrarySort } from "./use-library-sort";

const ERA = {
  direction: LibrarySortDirection.Asc,
  field: LibrarySortField.AuthorEra,
};
const TITLE = {
  direction: LibrarySortDirection.Desc,
  field: LibrarySortField.TextTitle,
};

const { describeSort, flipSort, reorderSorts, toggleSort } = renderHook(() =>
  useLibrarySort(),
).result.current;

describe(useLibrarySort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibrarySort());

    expect(result.current).toStrictEqual({
      describeSort: expect.any(Function) as unknown,
      flipSort: expect.any(Function) as unknown,
      reorderSorts: expect.any(Function) as unknown,
      toggleSort: expect.any(Function) as unknown,
    });
  });

  describe(describeSort, () => {
    it("words an attribute", () => {
      expect(describeSort(LibrarySortField.AuthorEra).label).toBe("Author era");
    });
  });

  describe(toggleSort, () => {
    it("adds an attribute last, ascending", () => {
      expect(toggleSort([ERA], LibrarySortField.TextTitle)).toStrictEqual([
        ERA,
        {
          direction: LibrarySortDirection.Asc,
          field: LibrarySortField.TextTitle,
        },
      ]);
    });

    it("removes an attribute that is already sorted, keeping the order of the rest", () => {
      expect(
        toggleSort([ERA, TITLE], LibrarySortField.AuthorEra),
      ).toStrictEqual([TITLE]);
    });
  });

  describe(flipSort, () => {
    it("reverses the direction of one attribute in place", () => {
      expect(flipSort([ERA, TITLE], LibrarySortField.AuthorEra)).toStrictEqual([
        {
          direction: LibrarySortDirection.Desc,
          field: LibrarySortField.AuthorEra,
        },
        TITLE,
      ]);
      expect(
        flipSort([ERA, TITLE], LibrarySortField.TextTitle)[1],
      ).toStrictEqual({
        direction: LibrarySortDirection.Asc,
        field: LibrarySortField.TextTitle,
      });
    });
  });

  describe(reorderSorts, () => {
    it("orders the sorts as the fields are given, keeping their directions", () => {
      expect(
        reorderSorts(
          [ERA, TITLE],
          [LibrarySortField.TextTitle, LibrarySortField.AuthorEra],
        ),
      ).toStrictEqual([TITLE, ERA]);
    });

    it("drops a sort the order leaves out, and a field that is not sorted", () => {
      expect(
        reorderSorts([ERA, TITLE], ["nonsense", LibrarySortField.TextTitle]),
      ).toStrictEqual([TITLE]);
    });
  });
});
