import { act, renderHook } from "@testing-library/react";
import { createElement, useState } from "react";
import { describe, expect, it } from "vitest";

import { useStripMenu } from "./use-strip-menu";
import { StripMenuContext } from "./use-strip-menu.constants";

import type { ReactNode } from "react";

// 🔐 Private Functions

/** The strip around two menus, holding which is open. */
function Strip(properties: Readonly<{ children: ReactNode }>): ReactNode {
  const [openId, setOpenId] = useState<string>();

  return createElement(
    StripMenuContext,
    { value: { openId, setOpenId } },
    properties.children,
  );
}

describe(useStripMenu, () => {
  it("opens one menu at a time, and closing another leaves it open", () => {
    const { result } = renderHook(() => [useStripMenu(), useStripMenu()], {
      wrapper: Strip,
    });
    const open = (): boolean[] => result.current.map((menu) => menu.open);

    act(() => {
      result.current[0]?.onOpenChange(true);
    });
    act(() => {
      result.current[1]?.onOpenChange(true);
    });

    expect(open()).toStrictEqual([false, true]);

    act(() => {
      result.current[0]?.onOpenChange(false);
    });

    expect(open()).toStrictEqual([false, true]);

    act(() => {
      result.current[1]?.onOpenChange(false);
    });

    expect(open()).toStrictEqual([false, false]);
  });

  it("keeps its own state outside a strip", () => {
    const { result } = renderHook(() => useStripMenu());

    act(() => {
      result.current.onOpenChange(true);
    });

    expect(result.current.open).toBe(true);
  });
});
