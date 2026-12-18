import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickedGroup } from "./use-picked-group";

import type { MetricGroup } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

function group(id: string, children?: readonly MetricGroup[]): MetricGroup {
  return {
    ...(children === undefined ? {} : { children }),
    id,
    isPreview: false,
    key: id,
    label: id.toUpperCase(),
    level: 0,
    path: null,
    rank: null,
    values: [],
  };
}

const TREE = [group("a", [group("a1")]), group("b")];

describe(usePickedGroup, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickedGroup());

    expect(result.current).toStrictEqual({
      findPickedGroup: expect.any(Function) as () => void,
    });
  });

  it("names a group of any depth for the Group strip, in a color", () => {
    const { result } = renderHook(() => usePickedGroup());

    expect(result.current.findPickedGroup(TREE, "a1", "red")).toStrictEqual({
      color: "red",
      id: "a1",
      label: "A1",
    });
    expect(result.current.findPickedGroup(TREE, "b", undefined)).toStrictEqual({
      color: undefined,
      id: "b",
      label: "B",
    });
  });

  it("names nothing for a group the tree does not hold", () => {
    const { result } = renderHook(() => usePickedGroup());

    expect(result.current.findPickedGroup(TREE, "gone", "red")).toBeUndefined();
  });
});
