import { renderHook } from "@testing-library/react";
import { isValidElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { useRowLabels } from "./use-row-labels";

import type { TimelineGroup } from "../../../../../../../../../components/layouts/layout-timeline/layout-timeline.types";

const GROUPS: ReadonlyMap<string, TimelineGroup> = new Map([
  ["/0:a", { fallback: false, key: "a", level: 0 }],
]);

const getLevelIcons = (): (string | undefined)[] => [];

describe(useRowLabels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useRowLabels(GROUPS, [], { getLevelIcons, onToggle: vi.fn() }),
    );

    expect(result.current).toStrictEqual({ renderLabel: expect.any(Function) });
  });

  it("returns the same renderer across a rerender", () => {
    const controls = { getLevelIcons, onToggle: vi.fn() };
    const { rerender, result } = renderHook(() =>
      useRowLabels(GROUPS, [], controls),
    );
    const first = result.current;

    rerender();

    expect(result.current.renderLabel).toBe(first.renderLabel);
  });

  it("draws a row's name as an element", () => {
    const { result } = renderHook(() =>
      useRowLabels(GROUPS, [], { getLevelIcons, onToggle: vi.fn() }),
    );

    expect(
      isValidElement(
        result.current.renderLabel({
          collapsed: false,
          isGroup: true,
          resource: { id: "/0:a", title: "a" },
        }),
      ),
    ).toBe(true);
  });
});
