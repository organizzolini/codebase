import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTableColumnHeads } from "./use-table-column-heads";

import type { SortingFacetInput } from "../../../../../../../../../../graphql/generated/operations";
import type { TableColumn } from "../../../../layout-database-table.types";

const {
  clearColumnSort,
  createHeaderActions,
  getColumnSort,
  getSortDirection,
  setColumnSort,
} = renderHook(() => useTableColumnHeads()).result.current;

const NAME: TableColumn = { id: "name", kind: "name", label: "Name" };
const START: TableColumn = { id: "start", kind: "start", label: "Start" };
const VENUS: TableColumn = {
  id: "venus",
  kind: "attribute",
  label: "Venus",
  prefix: "venus",
};
const NUMBER: TableColumn = { id: "number", kind: "number", label: "#" };
const SORTS: SortingFacetInput[] = [
  { field: "group", order: "ASCENDING" },
  { field: "name", order: "DESCENDING" },
];

describe(useTableColumnHeads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableColumnHeads());

    expect(result.current).toStrictEqual({
      clearColumnSort: expect.any(Function),
      createHeaderActions: expect.any(Function),
      getColumnSort: expect.any(Function),
      getSortDirection: expect.any(Function),
      setColumnSort: expect.any(Function),
    });
  });

  describe(getColumnSort, () => {
    it("maps columns to the sorts that order by them", () => {
      expect(getColumnSort(NAME)).toStrictEqual({ field: "name" });
      expect(getColumnSort(START)).toStrictEqual({ field: "start" });
      expect(getColumnSort({ ...START, id: "end", kind: "end" })).toStrictEqual(
        { field: "end" },
      );
      expect(
        getColumnSort({
          id: "duration",
          kind: "duration",
          label: "Duration",
        }),
      ).toStrictEqual({ field: "duration" });
      expect(getColumnSort(VENUS)).toStrictEqual({ field: "venus" });
      expect(getColumnSort(NUMBER)).toBeUndefined();
    });
  });

  describe(getSortDirection, () => {
    it("names the direction only for the primary sort", () => {
      expect(
        getSortDirection([{ field: "name", order: "DESCENDING" }], NAME),
      ).toBe("DESCENDING");
      expect(getSortDirection(SORTS, NAME)).toBeUndefined();
      expect(getSortDirection([], NAME)).toBeUndefined();
      expect(getSortDirection(SORTS, NUMBER)).toBeUndefined();
    });
  });

  describe(setColumnSort, () => {
    it("puts the column's sort first, replacing its earlier entry", () => {
      expect(setColumnSort(SORTS, NAME, "ASCENDING")).toStrictEqual([
        { field: "name", order: "ASCENDING" },
        { field: "group", order: "ASCENDING" },
      ]);
    });

    it("tells attributes apart by their id", () => {
      expect(
        setColumnSort(
          [{ field: "mars", order: "ASCENDING" }],
          VENUS,
          "DESCENDING",
        ),
      ).toStrictEqual([
        { field: "venus", order: "DESCENDING" },
        { field: "mars", order: "ASCENDING" },
      ]);
    });

    it("leaves the sorts for a column that cannot sort", () => {
      expect(setColumnSort(SORTS, NUMBER, "ASCENDING")).toStrictEqual(SORTS);
    });
  });

  describe(clearColumnSort, () => {
    it("drops the column's sort", () => {
      expect(clearColumnSort(SORTS, NAME)).toStrictEqual([
        { field: "group", order: "ASCENDING" },
      ]);
    });

    it("gives nothing when none are left", () => {
      expect(
        clearColumnSort([{ field: "name", order: "ASCENDING" }], NAME),
      ).toBeUndefined();
    });

    it("keeps the sorts for a column that cannot sort", () => {
      expect(clearColumnSort(SORTS, NUMBER)).toStrictEqual(SORTS);
    });
  });

  describe(createHeaderActions, () => {
    const ids = ["name", "start", "venus"];

    it("moves and deselects with explicit ids", () => {
      const onColumnsChange = vi.fn();
      const actions = createHeaderActions(START, {
        ids,
        onColumnsChange,
        sort: [],
      });

      actions.onMoveLeft?.();
      actions.onMoveRight?.();
      actions.onRemove?.();

      expect(onColumnsChange.mock.calls).toStrictEqual([
        [["start", "name", "venus"]],
        [["name", "venus", "start"]],
        [["name", "venus"]],
      ]);
    });

    it("disables moving past the ends and removing the last column", () => {
      const first = createHeaderActions(NAME, {
        ids,
        onColumnsChange: vi.fn(),
        sort: [],
      });
      const last = createHeaderActions(VENUS, {
        ids,
        onColumnsChange: vi.fn(),
        sort: [],
      });
      const only = createHeaderActions(NAME, {
        ids: ["name"],
        onColumnsChange: vi.fn(),
        sort: [],
      });

      expect(first.onMoveLeft).toBeUndefined();
      expect(last.onMoveRight).toBeUndefined();
      expect(only.onRemove).toBeUndefined();
    });

    it("sorts and clears through the handler", () => {
      const onSortChange = vi.fn();
      const actions = createHeaderActions(NAME, {
        ids,
        onSortChange,
        sort: [{ field: "name", order: "ASCENDING" }],
      });

      actions.onSort?.("DESCENDING");
      actions.onClearSort?.();

      const held = [{ field: "name", order: "ASCENDING" }];

      expect(
        onSortChange.mock.calls.map(([field, write]) => [
          field,
          (write as (facets: typeof held) => unknown)(held),
        ]),
      ).toStrictEqual([
        ["name", [{ field: "name", order: "DESCENDING" }]],
        ["name", undefined],
      ]);
    });

    it("offers no clear sort for a column that does not lead the sorts", () => {
      const actions = createHeaderActions(NAME, {
        ids,
        onSortChange: vi.fn(),
        sort: [],
      });

      expect(actions.onClearSort).toBeUndefined();
      expect(actions.onSort).toBeDefined();
    });

    it("offers nothing without handlers or for a position column", () => {
      expect(createHeaderActions(NAME, { ids, sort: [] })).toStrictEqual({});
      expect(
        createHeaderActions(NUMBER, {
          ids,
          onColumnsChange: vi.fn(),
          onSortChange: vi.fn(),
          sort: [],
        }),
      ).toStrictEqual({});
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useTableColumnHeads());
    const first = result.current;

    rerender();

    expect(result.current.createHeaderActions).toBe(first.createHeaderActions);
    expect(result.current.getSortDirection).toBe(first.getSortDirection);
    expect(result.current.setColumnSort).toBe(first.setColumnSort);
  });
});
