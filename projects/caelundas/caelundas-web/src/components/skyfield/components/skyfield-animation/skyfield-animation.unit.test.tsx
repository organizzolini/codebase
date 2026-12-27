import { render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldOptions,
  createSkyfieldScene,
} from "../../../../../testing/browser/skyfield-scene";
import { useSkyfieldStore } from "../../hooks/use-skyfield-store/use-skyfield-store";

import { SkyfieldAnimation } from "./skyfield-animation";

const { publishSkyfieldDrawing } = renderHook(() => useSkyfieldStore()).result
  .current;

describe(SkyfieldAnimation, () => {
  afterEach(() => {
    publishSkyfieldDrawing();
    vi.restoreAllMocks();
  });

  it("applies its class name", () => {
    render(<SkyfieldAnimation className="skyfield-animation" />);

    expect(screen.getByTestId("skyfield-animation").className).toBe(
      "skyfield-animation",
    );
  });

  it("draws the published sky over its background", () => {
    installRecordingContext();
    publishSkyfieldDrawing({
      background: "linear-gradient(#111111, #222222)",
      frame: createSkyfieldFrame(),
      options: createSkyfieldOptions(),
      scene: createSkyfieldScene(),
    });
    render(<SkyfieldAnimation />);

    const animation = screen.getByTestId("skyfield-animation");

    expect(animation.querySelector("canvas")).not.toBeNull();
    expect(animation.style.background).toContain("linear-gradient");
  });

  it("draws nothing without a sky", () => {
    render(<SkyfieldAnimation />);

    expect(
      screen.getByTestId("skyfield-animation").querySelector("canvas"),
    ).toBeNull();
  });
});
