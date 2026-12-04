import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LibraryGroupField } from "../../../graphql/generated/operations";

import { useLibraryGrid } from "./use-library-grid";

import type { LibraryAuthorRow } from "../../../components/library/library-grid/library-grid.types";

const { sectionsOf } = renderHook(() => useLibraryGrid()).result.current;

const rowOf = (era: string): LibraryAuthorRow =>
  ({ author: { era } }) as unknown as LibraryAuthorRow;
const ROWS = [rowOf("CLASSICAL"), rowOf("CLASSICAL"), rowOf("LATE")];

describe(useLibraryGrid, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibraryGrid());

    expect(result.current).toStrictEqual({
      sectionsOf: expect.any(Function) as unknown,
    });
  });

  it("makes one headless section when nothing is grouped", () => {
    expect(sectionsOf(ROWS, [])).toStrictEqual([{ heading: null, rows: ROWS }]);
  });

  it("starts a section wherever the heading changes", () => {
    const sections = sectionsOf(ROWS, [LibraryGroupField.Era]);

    expect(sections.map((section) => section.rows.length)).toStrictEqual([
      2, 1,
    ]);
    expect(sections.map((section) => section.heading)).toStrictEqual([
      expect.any(String) as unknown,
      expect.any(String) as unknown,
    ]);
  });
});
