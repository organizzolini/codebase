import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SkyfieldDial } from "./skyfield-dial";

import type { SkyfieldDialModel } from "../../hooks/use-skyfield-dials/use-skyfield-dials.types";

const onPress = vi.fn<() => void>();
const onRelease = vi.fn<() => void>();
const onValueChange = vi.fn<(value: number) => void>();
const DIAL: SkyfieldDialModel = {
  maximum: 135,
  minimum: -45,
  onRelease,
  onValueChange,
  step: 1,
  strip: {
    facets: [
      {
        key: "altitude",
        label: "Pan down",
        onPress,
        segments: [
          { key: "value", label: "45°" },
          { key: "next", label: "Pan up" },
        ],
      },
    ],
    icon: null,
    title: "Altitude",
  },
  toText: (value) => `${value}°`,
  value: 45,
};

/** What the slider says it is at. */
function toRead(): null | string {
  return screen.getByRole("slider").getAttribute("aria-valuetext");
}

describe(SkyfieldDial, () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("applies its class name", () => {
    render(
      <SkyfieldDial
        className="skyfield-dial"
        dial={DIAL}
      />,
    );

    expect(screen.getByTestId("skyfield-dial").className).toBe("skyfield-dial");
  });

  it("steps by its buttons, one at its end disabled", () => {
    render(<SkyfieldDial dial={DIAL} />);
    fireEvent.click(screen.getByRole("button", { name: "Pan down" }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Pan up" })
        .disabled,
    ).toBe(true);
  });

  it("disables a slider with nowhere to go", () => {
    const { rerender } = render(<SkyfieldDial dial={DIAL} />);

    expect(screen.getByRole<HTMLInputElement>("slider").disabled).toBe(false);

    rerender(<SkyfieldDial dial={{ ...DIAL, maximum: 0, minimum: 0 }} />);

    expect(screen.getByRole<HTMLInputElement>("slider").disabled).toBe(true);
  });

  it("stays where it is dragged until the setting changes", () => {
    const { rerender } = render(<SkyfieldDial dial={DIAL} />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "60" } });

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(60);
    expect(toRead()).toBe("60°");

    rerender(<SkyfieldDial dial={{ ...DIAL, value: 60 }} />);
    rerender(<SkyfieldDial dial={DIAL} />);

    expect(toRead()).toBe("45°");
  });

  it("stays under the finger while the sky catches up, and writes once let go", () => {
    const { rerender } = render(<SkyfieldDial dial={DIAL} />);
    const slider = screen.getByRole("slider");
    fireEvent.pointerDown(slider);
    fireEvent.change(slider, { target: { value: "60" } });
    rerender(<SkyfieldDial dial={{ ...DIAL, value: 52 }} />);

    expect(toRead()).toBe("60°");
    expect(onRelease).not.toHaveBeenCalled();

    fireEvent.pointerUp(slider);

    expect(onRelease).toHaveBeenCalledTimes(1);
    expect(toRead()).toBe("60°");

    rerender(<SkyfieldDial dial={{ ...DIAL, value: 30 }} />);

    expect(toRead()).toBe("30°");
  });
});
