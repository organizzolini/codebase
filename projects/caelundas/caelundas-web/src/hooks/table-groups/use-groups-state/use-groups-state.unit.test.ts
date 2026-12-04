import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { INITIAL_TABLE_GROUPS } from "../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.constants";

import { useGroupsState } from "./use-groups-state";

describe(useGroupsState, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupsState());

    expect(result.current).toStrictEqual({
      dispatch: expect.any(Function) as unknown,
      state: INITIAL_TABLE_GROUPS,
    });
  });

  it("keeps its own state when no provider holds one", () => {
    const { result } = renderHook(() => useGroupsState());

    act(() => {
      result.current.dispatch({ id: "a", type: "toggle" });
    });

    expect(result.current.state.expanded).not.toStrictEqual(
      INITIAL_TABLE_GROUPS.expanded,
    );
  });
});
