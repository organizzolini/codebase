import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTableColumnHeads } from "./use-table-column-heads";

import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";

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
  kind: "tag",
  label: "Venus",
  prefix: "Venus",
};
const NUMBER: TableColumn = { id: "number", kind: "number", label: "#" };
const SORTS: QuerySortLevel[] = [
  { sortDirection: "ASC", sortKey: "ORDER" },
  { sortDirection: "DESC", sortKey: "NAME" },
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
      expect(getColumnSort(NAME)).toStrictEqual({ sortKey: "NAME" });
      expect(getColumnSort(START)).toStrictEqual({ sortKey: "START" });
      expect(getColumnSort({ ...START, id: "end", kind: "end" })).toStrictEqual(
        {
          sortKey: "END",
        },
      );
      expect(
        getColumnSort({
          id: "duration",
          kind: "duration",
          label: "Duration",
        }),
      ).toStrictEqual({ sortKey: "DURATION" });
      expect(getColumnSort(VENUS)).toStrictEqual({
        sortKey: "TAG",
        tag: "venus",
      });
      expect(getColumnSort(NUMBER)).toBeUndefined();
    });
  });

  describe(getSortDirection, () => {
    it("names the direction only for the primary sort", () => {
      expect(
        getSortDirection([{ sortDirection: "DESC", sortKey: "NAME" }], NAME),
      ).toBe("DESC");
      expect(getSortDirection(SORTS, NAME)).toBeUndefined();
      expect(getSortDirection([], NAME)).toBeUndefined();
      expect(getSortDirection(SORTS, NUMBER)).toBeUndefined();
    });
  });

  describe(setColumnSort, () => {
    it("puts the column's sort first, replacing its earlier entry", () => {
      expect(setColumnSort(SORTS, NAME, "ASC")).toStrictEqual([
        { sortDirection: "ASC", sortKey: "NAME" },
        { sortDirection: "ASC", sortKey: "ORDER" },
      ]);
    });

    it("tells tags apart by their id", () => {
      expect(
        setColumnSort(
          [{ sortDirection: "ASC", sortKey: "TAG", tag: "mars" }],
          VENUS,
          "DESC",
        ),
      ).toStrictEqual([
        { sortDirection: "DESC", sortKey: "TAG", tag: "venus" },
        { sortDirection: "ASC", sortKey: "TAG", tag: "mars" },
      ]);
    });

    it("leaves the sorts for a column that cannot sort", () => {
      expect(setColumnSort(SORTS, NUMBER, "ASC")).toStrictEqual(SORTS);
    });
  });

  describe(clearColumnSort, () => {
    it("drops the column's sort", () => {
      expect(clearColumnSort(SORTS, NAME)).toStrictEqual([
        { sortDirection: "ASC", sortKey: "ORDER" },
      ]);
    });

    it("gives nothing when none are left", () => {
      expect(
        clearColumnSort([{ sortDirection: "ASC", sortKey: "NAME" }], NAME),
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
        sort: [{ sortDirection: "ASC", sortKey: "NAME" }],
      });

      actions.onSort?.("DESC");
      actions.onClearSort?.();

      expect(onSortChange.mock.calls).toStrictEqual([
        [[{ sortDirection: "DESC", sortKey: "NAME" }]],
        [undefined],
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
