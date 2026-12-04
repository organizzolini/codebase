import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  SKY_COLORS,
  SKY_SLIDERS,
} from "../../calendar/use-night-sky/hooks/use-night-sky-controls/night-sky-controls.constants";

import { useSkySteps } from "./use-sky-steps";

const {
  createSliderItem,
  createStepItems,
  createSwatchItems,
  findNearestStep,
} = renderHook(() => useSkySteps()).result.current;

describe(useSkySteps, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkySteps());

    expect(result.current).toStrictEqual({
      createSliderItem: expect.any(Function) as unknown,
      createStepItems: expect.any(Function) as unknown,
      createSwatchItems: expect.any(Function) as unknown,
      findNearestStep: expect.any(Function) as unknown,
    });
  });

  it("offers a setting's values as radios, none twice", () => {
    for (const control of SKY_SLIDERS) {
      const steps = createStepItems(control);
      const values = steps.map((step) => step.value);

      expect(steps.every((step) => step.radio)).toBe(true);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("names a setting's branch after its key", () => {
    for (const control of SKY_SLIDERS) {
      expect(createSliderItem(control).value).toBe(`branch:${control.key}`);
    }
  });

  it("snaps a value to the step nearest it", () => {
    for (const control of SKY_SLIDERS) {
      expect(findNearestStep(control, control.minimum - 1000)).toBe(
        control.minimum,
      );
      expect(findNearestStep(control, control.maximum + 1000)).toBe(
        control.maximum,
      );
    }
  });

  it("draws a swatch for each color a setting offers", () => {
    for (const control of SKY_COLORS) {
      const swatches = createSwatchItems(control);

      expect(swatches.every((swatch) => swatch.icon !== undefined)).toBe(true);
    }
  });
});
