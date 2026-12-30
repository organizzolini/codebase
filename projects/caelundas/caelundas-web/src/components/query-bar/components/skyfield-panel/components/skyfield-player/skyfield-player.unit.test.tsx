import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useSkyfieldPlayback } from "../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";

import { SkyfieldPlayer } from "./skyfield-player";

import type { QueryStripModel } from "@codebase/presentation";

const { getSkyfieldPlayback, setSkyfieldPlaybackSpeed } = renderHook(() =>
  useSkyfieldPlayback(),
).result.current;

const reset = vi.fn<() => void>();
const toggle = vi.fn<() => void>();

/** The player as playback now is. */
function draw(onReset?: () => void): void {
  cleanup();
  render(
    <SkyfieldPlayer
      playback={getSkyfieldPlayback()}
      strip={toStrip(onReset)}
      timestamp="2026-12-01 00:00"
    />,
  );
}

function press(name: string): void {
  fireEvent.click(screen.getByRole("button", { name }));
}

/** The Play strip, with its reset if the time may go back. */
function toStrip(onReset?: () => void): QueryStripModel {
  return {
    facets: [
      {
        key: "play",
        label: "Play range",
        onPress: toggle,
        segments: [
          { key: "value", label: "1d/s" },
          { key: "next", label: "Reset to range start", onPress: onReset },
        ],
      },
    ],
    icon: null,
    title: "Play",
  };
}

describe(SkyfieldPlayer, () => {
  // The playback store is module-level, so it would reach later test files.
  afterEach(() => {
    setSkyfieldPlaybackSpeed("1d");
  });

  it("applies its class name", () => {
    cleanup();
    render(
      <SkyfieldPlayer
        className="skyfield-player"
        playback={getSkyfieldPlayback()}
        strip={toStrip()}
        timestamp="2026-12-01 00:00"
      />,
    );

    expect(screen.getByTestId("skyfield-player").className).toBe(
      "skyfield-player",
    );
    expect(screen.getByText("2026-12-01")).toBeDefined();
    expect(screen.getByText("00:00")).toBeDefined();
  });

  it("plays and resets by its strip", () => {
    draw(reset);
    press("Play range");
    press("Reset to range start");

    expect(toggle).toHaveBeenCalledTimes(1);
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("sets the speed and the loop", () => {
    draw();
    const { loop } = getSkyfieldPlayback();
    fireEvent.change(screen.getByRole("combobox", { name: "Speed" }), {
      target: { value: "1h" },
    });
    press("Loop");

    expect(getSkyfieldPlayback()).toMatchObject({ loop: !loop, speed: "1h" });

    press("Loop");
  });

  it("offers no reset at the range's start", () => {
    draw();

    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Reset to range start",
      }).disabled,
    ).toBe(true);
  });
});
