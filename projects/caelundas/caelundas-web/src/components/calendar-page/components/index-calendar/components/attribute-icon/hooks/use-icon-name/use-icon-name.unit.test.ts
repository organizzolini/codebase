import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useIconName } from "./use-icon-name";

describe(useIconName, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useIconName("moon"));

    expect(result.current).toStrictEqual({ iconName: "moon" });
  });

  it("knows a lucide slug and not another name", () => {
    expect(
      renderHook(() => useIconName("not-an-icon")).result.current.iconName,
    ).toBeUndefined();
  });

  it("gives nothing for no name", () => {
    expect(
      renderHook(() => useIconName(undefined)).result.current.iconName,
    ).toBeUndefined();
  });
});
