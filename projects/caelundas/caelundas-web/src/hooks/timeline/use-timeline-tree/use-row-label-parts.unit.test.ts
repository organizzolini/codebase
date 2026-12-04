import { render, renderHook } from "@testing-library/react";
import { createElement, Fragment } from "react";
import { describe, expect, it } from "vitest";

import { useRowLabelParts } from "./use-row-label-parts";

describe(useRowLabelParts, () => {
  it("draws a caret, right when closed and down when open", () => {
    const closed = renderHook(() => useRowLabelParts(true, false)).result
      .current.caret;
    const open = renderHook(() => useRowLabelParts(false, false)).result.current
      .caret;

    expect(
      render(createElement(Fragment, null, closed))
        .container.querySelector("svg")
        ?.getAttribute("class"),
    ).toContain("chevron-right");
    expect(
      render(createElement(Fragment, null, open))
        .container.querySelector("svg")
        ?.getAttribute("class"),
    ).toContain("chevron-down");
  });

  it("mutes a fallback and tints a colored row", () => {
    expect(
      renderHook(() => useRowLabelParts(false, true)).result.current
        .pillClassName,
    ).toContain("text-muted-foreground");
    expect(
      renderHook(() => useRowLabelParts(false, false, "rgb(255, 0, 0)")).result
        .current.tint,
    ).toBeDefined();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useRowLabelParts(false, false));

    expect(result.current).toStrictEqual({
      caret: expect.anything() as unknown,
      pillClassName: "truncate",
      tint: undefined,
    });
  });
});
