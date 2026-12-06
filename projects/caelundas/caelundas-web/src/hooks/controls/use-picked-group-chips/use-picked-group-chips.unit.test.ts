import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickedGroupChips } from "./use-picked-group-chips";

describe(usePickedGroupChips, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickedGroupChips());

    expect(result.current).toStrictEqual({
      listPickedGroups: expect.any(Function),
    });
  });

  it("lists the picked groups the layout still holds, in order", () => {
    const { result } = renderHook(() => usePickedGroupChips());

    expect(
      result.current.listPickedGroups({
        groupIds: ["a", "c"],
        picked: [
          { color: undefined, id: "c", label: "C" },
          { color: undefined, id: "b", label: "B" },
          { color: undefined, id: "a", label: "A" },
        ],
      }),
    ).toStrictEqual([
      { color: undefined, id: "c", label: "C" },
      { color: undefined, id: "a", label: "A" },
    ]);
  });
});
