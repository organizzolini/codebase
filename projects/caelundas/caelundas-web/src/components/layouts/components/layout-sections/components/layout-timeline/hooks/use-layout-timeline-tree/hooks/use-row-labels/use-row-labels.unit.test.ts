import { renderHook } from "@testing-library/react";
import { isValidElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { LayoutGroupPlaceholder } from "../../../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";

import { useRowLabels } from "./use-row-labels";

import type { TimelineRows } from "../../../../layout-timeline.types";
import type { ReactElement } from "react";

const ROWS: Pick<TimelineRows, "groups" | "placeholders"> = {
  groups: new Map([["/0:a", { fallback: false, key: "a", level: 0 }]]),
  placeholders: new Set(["/0:a:placeholder:0", "/0:a:placeholder:1"]),
};

const getLevelIcons = (): (string | undefined)[] => [];

describe(useRowLabels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useRowLabels(ROWS, [], { getLevelIcons, onToggle: vi.fn() }),
    );

    expect(result.current).toStrictEqual({ renderLabel: expect.any(Function) });
  });

  it("returns the same renderer across a rerender", () => {
    const controls = { getLevelIcons, onToggle: vi.fn() };
    const { rerender, result } = renderHook(() =>
      useRowLabels(ROWS, [], controls),
    );
    const first = result.current;

    rerender();

    expect(result.current.renderLabel).toBe(first.renderLabel);
  });

  it("draws a row's name as an element", () => {
    const { result } = renderHook(() =>
      useRowLabels(ROWS, [], { getLevelIcons, onToggle: vi.fn() }),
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

  it("draws a placeholder row's label as a placeholder, never as a group's name", () => {
    const { result } = renderHook(() =>
      useRowLabels(ROWS, [], { getLevelIcons, onToggle: vi.fn() }),
    );
    const label = result.current.renderLabel({
      collapsed: false,
      isGroup: false,
      resource: { id: "/0:a:placeholder:0", title: "" },
    }) as ReactElement<{ count: number; shape: string }>;

    expect(label.type).toBe(LayoutGroupPlaceholder);
    expect(label.props).toStrictEqual(
      expect.objectContaining({ count: 1, shape: "row" }),
    );
  });

  it("stretches a placeholder row's label across its cell, which is a flex row", () => {
    const { result } = renderHook(() =>
      useRowLabels(ROWS, [], { getLevelIcons, onToggle: vi.fn() }),
    );
    const label = result.current.renderLabel({
      collapsed: false,
      isGroup: false,
      resource: { id: "/0:a:placeholder:0", title: "" },
    }) as ReactElement<{ className: string }>;

    expect(label.props.className).toBe("w-full");
  });

  it("announces only a group's first placeholder row", () => {
    const { result } = renderHook(() =>
      useRowLabels(ROWS, [], { getLevelIcons, onToggle: vi.fn() }),
    );
    const announced: boolean[] = [];

    for (const id of ROWS.placeholders) {
      const label = result.current.renderLabel({
        collapsed: false,
        isGroup: false,
        resource: { id, title: "" },
      }) as ReactElement<{ isAnnounced: boolean }>;

      announced.push(label.props.isAnnounced);
    }

    expect(announced).toStrictEqual([true, false]);
  });
});
