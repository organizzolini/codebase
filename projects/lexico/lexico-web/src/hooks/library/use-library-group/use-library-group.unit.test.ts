import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  AuthorEra,
  LibraryGroupField,
} from "../../../graphql/generated/operations";

import { useLibraryGroup } from "./use-library-group";

import type { LibraryAuthorRow } from "../../../components/library/library-grid/library-grid.types";

/** An author row with the era given. */
function rowOf(era: AuthorEra | null): LibraryAuthorRow {
  return {
    author: {
      endYear: null,
      era,
      fullName: null,
      id: "a1",
      name: "Ennius",
      slug: "ennius",
      startYear: null,
    },
    matches: [],
    workCount: 0,
    works: [],
  };
}

const { describeGroup, groupHeading, reorderGroups, toggleGroup } = renderHook(
  () => useLibraryGroup(),
).result.current;

describe(useLibraryGroup, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibraryGroup());

    expect(result.current).toStrictEqual({
      describeGroup: expect.any(Function) as unknown,
      groupHeading: expect.any(Function) as unknown,
      reorderGroups: expect.any(Function) as unknown,
      toggleGroup: expect.any(Function) as unknown,
    });
  });

  describe(groupHeading, () => {
    it("names the era an author falls under, or none", () => {
      expect(
        groupHeading(rowOf(AuthorEra.NeoLatin), [LibraryGroupField.Era]),
      ).toBe("Neo-Latin");
      expect(groupHeading(rowOf(null), [LibraryGroupField.Era])).toBe("No era");
    });

    it("has no heading when nothing is grouped", () => {
      expect(groupHeading(rowOf(AuthorEra.Late), [])).toBeNull();
    });
  });

  describe(describeGroup, () => {
    it("words the attribute", () => {
      expect(describeGroup(LibraryGroupField.Era)).toBe("Era");
    });
  });

  describe(toggleGroup, () => {
    it("adds a level, and removes it again", () => {
      expect(toggleGroup([], LibraryGroupField.Era)).toStrictEqual([
        LibraryGroupField.Era,
      ]);
      expect(
        toggleGroup([LibraryGroupField.Era], LibraryGroupField.Era),
      ).toStrictEqual([]);
    });
  });

  describe(reorderGroups, () => {
    it("keeps the levels the order names, dropping what is unknown", () => {
      expect(
        reorderGroups([LibraryGroupField.Era], ["nonsense", "ERA"]),
      ).toStrictEqual([LibraryGroupField.Era]);
      expect(reorderGroups([], ["ERA"])).toStrictEqual([]);
    });
  });
});
