import { renderHook } from "@testing-library/react";
import { Compass, Minus, Plus } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { useStepperStrip } from "./use-stepper-strip";

import type { StepperStripParts } from "./use-stepper-strip.types";

const PARTS: StepperStripParts = {
  icon: Compass,
  menu: {
    items: [],
    multiple: false,
    onValueChange: vi.fn<() => void>(),
    value: [],
  },
  nextIcon: Plus,
  nextLabel: "On",
  onNext: vi.fn<() => void>(),
  onPrevious: vi.fn<() => void>(),
  previousIcon: Minus,
  previousLabel: "Back",
  title: "Longitude",
  valueLabel: "15°",
};

describe(useStepperStrip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStepperStrip());

    expect(result.current).toStrictEqual({
      buildStepperStrip: expect.any(Function) as unknown,
    });
  });

  it("puts the value, with its menu, between the steps", () => {
    const { result } = renderHook(() => useStepperStrip());
    const [facet] = result.current.buildStepperStrip(PARTS).facets;

    expect(facet).toMatchObject({ label: "Back", onPress: PARTS.onPrevious });
    expect(facet?.segments).toMatchObject([
      { disabled: false, label: "15°", menu: PARTS.menu },
      { label: "On", onPress: PARTS.onNext },
    ]);
  });

  it("disables the value of a strip without a menu", () => {
    const { result } = renderHook(() => useStepperStrip());
    const strip = result.current.buildStepperStrip({
      ...PARTS,
      menu: undefined,
    });

    expect(strip.menu).toBeUndefined();
    expect(strip.facets[0]?.segments?.[0]).toMatchObject({ disabled: true });
  });
});
