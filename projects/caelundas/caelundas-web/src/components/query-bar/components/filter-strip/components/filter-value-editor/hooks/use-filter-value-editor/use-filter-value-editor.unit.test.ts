import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useFilterValueEditor } from "./use-filter-value-editor";

describe(useFilterValueEditor, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useFilterValueEditor({
        count: 1,
        kind: "text",
        onApply: vi.fn<() => void>(),
        value: null,
      }),
    );

    expect(result.current).toStrictEqual({
      handleApply: expect.any(Function),
      handleChange: expect.any(Function),
      handleKeyDown: expect.any(Function),
      texts: [""],
    });
  });

  it("fills an input from a single value and two from a range, a missing end blank", () => {
    const options = { kind: "number", onApply: vi.fn<() => void>() } as const;
    const one = renderHook(() =>
      useFilterValueEditor({ ...options, count: 1, value: 5 }),
    );
    const two = renderHook(() =>
      useFilterValueEditor({ ...options, count: 2, value: [7, null] }),
    );

    expect(one.result.current.texts).toStrictEqual(["5"]);
    expect(two.result.current.texts).toStrictEqual(["7", ""]);
  });

  it("writes a number within the bounds the field declares", () => {
    const onApply = vi.fn<(value: unknown) => void>();
    const { result } = renderHook(() =>
      useFilterValueEditor({
        count: 2,
        kind: "number",
        maximum: 23,
        minimum: 0,
        onApply,
        value: null,
      }),
    );

    act(() => {
      result.current.handleChange(0, "-4");
    });
    act(() => {
      result.current.handleChange(1, "912");
    });
    act(() => {
      result.current.handleApply();
    });

    expect(onApply).toHaveBeenLastCalledWith([0, 23]);
    expect(result.current.texts).toStrictEqual(["0", "23"]);
  });

  it("writes a number input as a number, text as text, and a blank as nothing", () => {
    const onApply = vi.fn<(value: unknown) => void>();
    const number = renderHook(() =>
      useFilterValueEditor({ count: 1, kind: "number", onApply, value: null }),
    );
    const text = renderHook(() =>
      useFilterValueEditor({ count: 1, kind: "text", onApply, value: null }),
    );

    act(() => {
      number.result.current.handleChange(0, "12");
    });
    act(() => {
      number.result.current.handleApply();
    });

    expect(onApply).toHaveBeenLastCalledWith(12);

    act(() => {
      text.result.current.handleChange(0, "12");
    });
    act(() => {
      text.result.current.handleApply();
    });

    expect(onApply).toHaveBeenLastCalledWith("12");

    act(() => {
      text.result.current.handleChange(0, " ");
    });
    act(() => {
      text.result.current.handleApply();
    });

    expect(onApply).toHaveBeenLastCalledWith(null);
  });
});
