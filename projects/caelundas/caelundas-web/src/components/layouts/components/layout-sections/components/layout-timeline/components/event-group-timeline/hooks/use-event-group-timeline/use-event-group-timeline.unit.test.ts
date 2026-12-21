import { render, renderHook } from "@testing-library/react";
import { createElement, Fragment } from "react";
import { describe, expect, it } from "vitest";

import { useEventGroupTimeline } from "./use-event-group-timeline";

const { createRowCaret, getRowPill } = renderHook(() => useEventGroupTimeline())
  .result.current;

describe(useEventGroupTimeline, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventGroupTimeline());

    expect(result.current).toStrictEqual({
      createRowCaret: expect.anything(),
      getRowPill: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useEventGroupTimeline());
    const first = result.current;

    rerender();

    expect(result.current.createRowCaret).toBe(first.createRowCaret);
    expect(result.current.getRowPill).toBe(first.getRowPill);
  });

  it("draws a caret, right when closed and down when open", () => {
    const closed = render(createElement(Fragment, null, createRowCaret(true)));
    const open = render(createElement(Fragment, null, createRowCaret(false)));

    expect(
      closed.container.querySelector("svg")?.getAttribute("class"),
    ).toContain("chevron-right");
    expect(
      open.container.querySelector("svg")?.getAttribute("class"),
    ).toContain("chevron-down");
  });

  it("mutes a fallback and tints a colored row", () => {
    expect(getRowPill(true).className).toContain("text-muted-foreground");
    expect(getRowPill(false, "rgb(255, 0, 0)").style).toBeDefined();
  });
});
