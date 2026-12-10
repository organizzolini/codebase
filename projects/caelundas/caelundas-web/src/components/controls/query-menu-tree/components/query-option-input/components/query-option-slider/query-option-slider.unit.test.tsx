import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionSlider } from "./query-option-slider";

import type { QueryMenuSliderInput } from "../../../../../../../hooks/query/use-query-menu-tree/use-query-menu-tree.types";

// 🔐 Private Constants

const INPUT: QueryMenuSliderInput = {
  kind: "slider",
  maximum: 1,
  minimum: 0,
  onValueChange: vi.fn<(value: number) => void>(),
  step: 0.05,
  unit: "",
  value: 0.3,
};

/**
 * The attribute selector a Tailwind `data-…:` sizing class waits for on its element.
 */
function readVariantSelector(element: Element, utility: string): string {
  const token = element.className
    .split(/\s+/u)
    .find((entry) => entry.endsWith(`:${utility}`));

  if (token === undefined) {
    throw new Error(`No ${utility} class on ${element.tagName}`);
  }

  const variant = token.slice(0, -`:${utility}`.length);
  const bracket = /^data-\[(.+)\]$/u.exec(variant)?.[1];

  return bracket === undefined ? `[${variant}]` : `[data-${bracket}]`;
}

describe(QueryOptionSlider, () => {
  it("sizes the slider by the attributes the installed base-ui emits, so it is not 0 by 0", () => {
    render(
      <QueryOptionSlider
        input={INPUT}
        name="Opacity"
      />,
    );

    const root = document.querySelector("[data-slot=slider]");
    const track = document.querySelector("[data-slot=slider-track]");
    const range = document.querySelector("[data-slot=slider-range]");

    expect(root?.matches("[data-orientation=horizontal]")).toBe(true);

    for (const [element, utility] of [
      [root, "w-full"],
      [track, "h-1"],
      [track, "w-full"],
      [range, "h-full"],
    ] as const) {
      expect(element).not.toBeNull();
      expect(
        element?.matches(readVariantSelector(element, utility)),
        `${utility} waits for an attribute the element lacks`,
      ).toBe(true);
    }
  });

  it("reads the value out and writes it on a keyboard step", () => {
    const onValueChange = vi.fn<(value: number) => void>();

    render(
      <QueryOptionSlider
        input={{ ...INPUT, onValueChange }}
        name="Opacity"
      />,
    );

    const thumb = screen.getByRole("slider", { hidden: true });

    fireEvent.change(thumb, { target: { value: "0.5" } });

    expect(screen.getByText("0.5")).toBeDefined();

    fireEvent.keyUp(thumb, { key: "ArrowRight" });

    expect(onValueChange).toHaveBeenLastCalledWith(0.5);
  });
});
