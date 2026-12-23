import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryOptionSlider } from "./use-query-option-slider";

import type { QueryMenuSliderInput } from "../../../../../../../../query-menu-tree.types";

describe(useQueryOptionSlider, () => {
  it("writes each new step once, holding it while the value lags", () => {
    const onValueChange = vi.fn<(value: number) => void>();
    const input: QueryMenuSliderInput = {
      kind: "slider",
      maximum: 1,
      minimum: 0,
      onValueChange,
      step: 0.1,
      value: 0,
    };
    const { rerender, result } = renderHook(
      (value: number) => useQueryOptionSlider({ ...input, value }),
      { initialProps: 0 },
    );

    act(() => {
      result.current.onChange([0.31]);
    });
    act(() => {
      result.current.onChange([0.29]);
    });

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(0.3);
    expect(result.current.shown).toBe(0.3);

    rerender(0.5);

    expect(result.current.shown).toBe(0.5);

    act(() => {
      result.current.onChange(7);
    });

    expect(onValueChange).toHaveBeenLastCalledWith(1);
  });

  it("drops the held value once the value changes, though it changes back", () => {
    const input: QueryMenuSliderInput = {
      kind: "slider",
      maximum: 10,
      minimum: 0,
      onValueChange: () => {},
      step: 1,
      value: 2,
    };
    const { rerender, result } = renderHook(
      (value: number) => useQueryOptionSlider({ ...input, value }),
      { initialProps: 2 },
    );

    act(() => {
      result.current.onChange(7);
    });
    rerender(5);
    rerender(2);

    expect(result.current.shown).toBe(2);
  });
});
