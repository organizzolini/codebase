import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useColumnSort } from "./use-column-sort";

import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

const NAME: TableColumn = { id: "name", kind: "name", label: "Name" };
const START: TableColumn = { id: "start", kind: "start", label: "Start" };
const VENUS: TableColumn = {
  id: "venus",
  kind: "tag",
  label: "Venus",
  prefix: "Venus",
};
const NUMBER: TableColumn = { id: "number", kind: "number", label: "#" };
const SORTS: GroupSort[] = [
  { direction: "asc", key: "order" },
  { direction: "desc", key: "name" },
];

const { clearColumnSort, getColumnSort, getSortDirection, setColumnSort } =
  renderHook(() => useColumnSort()).result.current;

describe(useColumnSort, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useColumnSort());

    expect(result.current).toStrictEqual({
      clearColumnSort: expect.any(Function) as unknown,
      getColumnSort: expect.any(Function) as unknown,
      getSortDirection: expect.any(Function) as unknown,
      setColumnSort: expect.any(Function) as unknown,
    });
  });

  describe(getColumnSort, () => {
    it("maps columns to the sorts that order by them", () => {
      expect(getColumnSort(NAME)).toStrictEqual({ key: "name" });
      expect(getColumnSort(START)).toStrictEqual({ key: "start" });
      expect(getColumnSort({ ...START, id: "end", kind: "end" })).toStrictEqual(
        {
          key: "end",
        },
      );
      expect(
        getColumnSort({
          id: "duration",
          kind: "duration",
          label: "Duration",
        }),
      ).toStrictEqual({ key: "duration" });
      expect(getColumnSort(VENUS)).toStrictEqual({ key: "tag", tag: "venus" });
      expect(getColumnSort(NUMBER)).toBeUndefined();
    });
  });

  describe(getSortDirection, () => {
    it("names the direction only for the primary sort", () => {
      expect(getSortDirection([{ direction: "desc", key: "name" }], NAME)).toBe(
        "desc",
      );
      expect(getSortDirection(SORTS, NAME)).toBeUndefined();
      expect(getSortDirection([], NAME)).toBeUndefined();
      expect(getSortDirection(SORTS, NUMBER)).toBeUndefined();
    });
  });

  describe(setColumnSort, () => {
    it("puts the column's sort first, replacing its earlier entry", () => {
      expect(setColumnSort(SORTS, NAME, "asc")).toStrictEqual([
        { direction: "asc", key: "name" },
        { direction: "asc", key: "order" },
      ]);
    });

    it("tells tags apart by their id", () => {
      expect(
        setColumnSort(
          [{ direction: "asc", key: "tag", tag: "mars" }],
          VENUS,
          "desc",
        ),
      ).toStrictEqual([
        { direction: "desc", key: "tag", tag: "venus" },
        { direction: "asc", key: "tag", tag: "mars" },
      ]);
    });

    it("leaves the sorts for a column that cannot sort", () => {
      expect(setColumnSort(SORTS, NUMBER, "asc")).toStrictEqual(SORTS);
    });
  });

  describe(clearColumnSort, () => {
    it("drops the column's sort", () => {
      expect(clearColumnSort(SORTS, NAME)).toStrictEqual([
        { direction: "asc", key: "order" },
      ]);
    });

    it("gives nothing when none are left", () => {
      expect(
        clearColumnSort([{ direction: "asc", key: "name" }], NAME),
      ).toBeUndefined();
    });

    it("keeps the sorts for a column that cannot sort", () => {
      expect(clearColumnSort(SORTS, NUMBER)).toStrictEqual(SORTS);
    });
  });
});
