import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useHeaderActions } from "./use-header-actions";

import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";

const NAME: TableColumn = { id: "name", kind: "name", label: "Name" };
const START: TableColumn = { id: "start", kind: "start", label: "Start" };
const VENUS: TableColumn = {
  id: "venus",
  kind: "tag",
  label: "Venus",
  prefix: "Venus",
};
const NUMBER: TableColumn = { id: "number", kind: "number", label: "#" };

const { createHeaderActions } = renderHook(() => useHeaderActions()).result
  .current;

describe(useHeaderActions, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useHeaderActions());

    expect(result.current).toStrictEqual({
      createHeaderActions: expect.any(Function) as unknown,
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
        sort: [{ direction: "asc", key: "name" }],
      });

      actions.onSort?.("desc");
      actions.onClearSort?.();

      expect(onSortChange.mock.calls).toStrictEqual([
        [[{ direction: "desc", key: "name" }]],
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
});
