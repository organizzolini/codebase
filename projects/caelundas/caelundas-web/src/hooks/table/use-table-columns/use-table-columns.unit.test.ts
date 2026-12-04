import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ALL_MENUS } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";

import { useTableColumns } from "./use-table-columns";

import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

const { getColumnWidth, getTableWidth, resolveColumns } = renderHook(() =>
  useTableColumns(),
).result.current;

const FIELDS: EventGroupField[] = [
  {
    description: "",
    id: "tag:aspect",
    label: "Aspect",
    levels: [],
    menus: ALL_MENUS,
    nodes: [
      {
        count: 1,
        depth: 1,
        id: "simple",
        name: "Simple",
        parentId: null,
        path: "Simple",
      },
    ],
    options: [],
    values: [],
  },
];

const TAG_COLUMN: TableColumn = {
  id: "tag:aspect",
  kind: "tag",
  label: "Aspect",
  prefix: "Aspect",
};

describe(useTableColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableColumns());

    expect(result.current).toStrictEqual({
      getColumnWidth: expect.any(Function) as unknown,
      getTableWidth: expect.any(Function) as unknown,
      isPositionColumn: expect.any(Function) as unknown,
      isTimeColumn: expect.any(Function) as unknown,
      resolveColumns: expect.any(Function) as unknown,
    });
  });

  describe(resolveColumns, () => {
    it("is the name and times when no ids are given", () => {
      expect(
        resolveColumns(undefined, FIELDS).map((column) => column.id),
      ).toStrictEqual(["name", "start", "end"]);
      expect(
        resolveColumns([], FIELDS).map((column) => column.id),
      ).toStrictEqual(["name", "start", "end"]);
    });

    it("keeps the order of the ids and names a tag root or a tag", () => {
      expect(
        resolveColumns(["simple", "tag:aspect", "end"], FIELDS),
      ).toStrictEqual([
        {
          id: "simple",
          kind: "tag",
          label: "Aspect › Simple",
          name: "Simple",
          prefix: "Aspect / Simple",
        },
        TAG_COLUMN,
        {
          icon: "calendar-arrow-up",
          id: "end",
          kind: "end",
          label: "End",
        },
      ]);
    });

    it("leaves out an id the data does not have", () => {
      expect(
        resolveColumns(["gone", "name"], FIELDS).map((column) => column.id),
      ).toStrictEqual(["name"]);
    });
  });

  describe(getColumnWidth, () => {
    it("gives each kind of column its width in rem", () => {
      expect(
        getColumnWidth({
          icon: "hash",
          id: "number",
          kind: "number",
          label: "#",
        }),
      ).toBe("4rem");
    });
  });

  describe(getTableWidth, () => {
    it("fills the room, or adds the columns' widths up if more", () => {
      expect(
        getTableWidth([
          { icon: "hash", id: "number", kind: "number", label: "#" },
          { icon: "text", id: "name", kind: "name", label: "Name" },
        ]),
      ).toBe("max(100%, 24rem)");
    });
  });
});
