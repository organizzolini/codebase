import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuSlider } from "./use-query-menu-slider";

import type { QueryMenuSliderInput } from "../../../../../../hooks/use-query-menu-tree/use-query-menu-tree.types";

const INPUT: QueryMenuSliderInput = {
  kind: "slider",
  maximum: 1,
  minimum: 0,
  onValueChange: vi.fn<(value: number) => void>(),
  step: 0.05,
  value: 0.3,
};

describe(useQueryMenuSlider, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuSlider(INPUT));

    expect(result.current).toStrictEqual({
      onChange: expect.any(Function),
      shown: 0.3,
    });
  });

  it("shows the number dragged to, a step of the range, until the value changes", () => {
    const { rerender, result } = renderHook(
      (input: QueryMenuSliderInput) => useQueryMenuSlider(input),
      { initialProps: INPUT },
    );

    act(() => {
      result.current.onChange([0.35000000000000003]);
    });

    expect(result.current.shown).toBe(0.35);

    rerender({ ...INPUT, value: 0.5 });

    expect(result.current.shown).toBe(0.5);
  });

  it("writes each new step of the range as it is reached, to the decimals of the step", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { result } = renderHook(() =>
      useQueryMenuSlider({ ...INPUT, onValueChange, value: 0.5 }),
    );

    act(() => {
      result.current.onChange(0.1 * 3);
    });

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(0.3);
  });

  it("writes nothing for a move within the step it is at", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { result } = renderHook(() =>
      useQueryMenuSlider({ ...INPUT, onValueChange }),
    );

    act(() => {
      result.current.onChange(0.31);
    });

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("steps from the minimum, not from zero", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const { result } = renderHook(() =>
      useQueryMenuSlider({
        ...INPUT,
        maximum: 90,
        minimum: 1,
        onValueChange,
        step: 0.5,
      }),
    );

    act(() => {
      result.current.onChange([10.3]);
    });

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(10.5);
  });
});
