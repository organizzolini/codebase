import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGroupRegistration } from "./use-group-registration";

import type { LoadedGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { LayoutGroupsAction } from "../../use-layout-group-expansion.types";

const GROUPS: LoadedGroup[] = [
  {
    children: [],
    columnCounts: [],
    count: 1,
    events: null,
    hasChildren: false,
    id: "/0:a",
    key: "a",
    label: "a",
    level: 0,
  },
];

describe(useGroupRegistration, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupRegistration({
        dispatch: vi.fn<(action: LayoutGroupsAction) => void>(),
        groups: GROUPS,
        query: { days: ["2026-03-01", "2026-03-31"] },
      }),
    );

    expect(result.current).toStrictEqual({});
  });

  it("registers the groups, and the same read again, but starts over when the read differs", () => {
    const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();
    const { rerender } = renderHook(
      ({ days }) =>
        useGroupRegistration({ dispatch, groups: GROUPS, query: { days } }),
      {
        initialProps: {
          days: ["2026-03-01", "2026-03-31"] as readonly [string, string],
        },
      },
    );

    rerender({ days: ["2026-03-01", "2026-03-31"] });
    rerender({ days: ["2026-04-01", "2026-04-30"] });

    expect(dispatch.mock.calls.map(([action]) => action.type)).toStrictEqual([
      "register",
      "reset",
    ]);
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ groupIds: ["/0:a"] }),
    );
  });

  describe("listLoadedGroups", () => {
    const group = (
      id: string,
      level: number,
      children: LoadedGroup[],
    ): LoadedGroup => ({
      children,
      count: 1,
      events: null,
      hasChildren: children.length > 0,
      id,
      key: id,
      label: id,
      level,
    });

    /** What the hook registers of the groups it is given. */
    const register = (
      groups: readonly LoadedGroup[],
    ): LayoutGroupsAction | undefined => {
      const dispatch = vi.fn<(action: LayoutGroupsAction) => void>();
      renderHook(() =>
        useGroupRegistration({ dispatch, groups, query: undefined }),
      );

      return dispatch.mock.calls[0]?.[0];
    };

    it("lists every group loaded at every level, with its level, in the tree's order", () => {
      expect(
        register([
          group("a", 0, [group("a-x", 1, []), group("a-y", 1, [])]),
          group("b", 0, []),
        ]),
      ).toStrictEqual({
        groupIds: ["a", "a-x", "a-y", "b"],
        groupLevels: [0, 1, 1, 0],
        type: "register",
      });
    });

    it("lists nothing when no group is loaded", () => {
      expect(register([])).toStrictEqual({
        groupIds: [],
        groupLevels: [],
        type: "register",
      });
    });
  });
});
