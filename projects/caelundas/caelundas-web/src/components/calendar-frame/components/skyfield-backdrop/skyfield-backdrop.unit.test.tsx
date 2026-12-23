import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStyle,
} from "../../../../../testing/browser/skyfield-scene";

import { computeTuningView } from "./components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.utilities";
import { publishSkyfieldDrawing } from "./hooks/use-skyfield-overrides/skyfield-store.utilities";
import { SkyfieldBackdrop } from "./skyfield-backdrop";

describe(SkyfieldBackdrop, () => {
  afterEach(() => {
    publishSkyfieldDrawing();
    vi.restoreAllMocks();
  });

  it("applies its class name", () => {
    render(<SkyfieldBackdrop className="skyfield-backdrop" />);

    expect(screen.getByTestId("skyfield-backdrop").className).toBe(
      "skyfield-backdrop",
    );
  });

  it("draws the published sky, out of reach of assistive technology", () => {
    installRecordingContext();
    publishSkyfieldDrawing({
      background: "linear-gradient(#111111, #222222)",
      drift: false,
      frame: createSkyfieldFrame(),
      scene: createSkyfieldScene(),
      style: createSkyfieldStyle(),
    });
    render(<SkyfieldBackdrop />);

    const backdrop = screen.getByTestId("skyfield-backdrop");

    expect(backdrop.getAttribute("aria-hidden")).toBe("true");
    expect(backdrop.querySelector("canvas")).not.toBeNull();
    expect(screen.queryByTestId("skyfield-tuning")).toBeNull();
  });

  it("lays the tuning overlay over the sky when the drawing asks", () => {
    const recording = installRecordingContext();

    publishSkyfieldDrawing({
      background: "",
      drift: false,
      frame: computeTuningView(createSkyfieldFrame()),
      scene: createSkyfieldScene(),
      style: createSkyfieldStyle({ tuning: true }),
      tuned: createSkyfieldFrame(),
    });
    render(<SkyfieldBackdrop />);

    expect(screen.getByTestId("skyfield-tuning")).toBeDefined();
    expect(recording.named("strokeRect")).not.toHaveLength(0);
  });

  it("is drawn at the opacity it is given, and opaque without one", () => {
    const { rerender } = render(<SkyfieldBackdrop opacity={0.4} />);

    expect(screen.getByTestId("skyfield-backdrop").style.opacity).toBe("0.4");

    rerender(<SkyfieldBackdrop />);

    expect(screen.getByTestId("skyfield-backdrop").style.opacity).toBe("");
  });

  it("draws nothing without a sky", () => {
    render(<SkyfieldBackdrop />);

    expect(
      screen.getByTestId("skyfield-backdrop").querySelector("canvas"),
    ).toBeNull();
  });
});
