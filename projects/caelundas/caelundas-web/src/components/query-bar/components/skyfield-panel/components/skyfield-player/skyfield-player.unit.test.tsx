import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useSkyfieldPlayback } from "../../../../../skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";

import { SkyfieldPlayer } from "./skyfield-player";

const {
  getSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  setSkyfieldPlaybackSpeed,
} = renderHook(() => useSkyfieldPlayback()).result.current;

/** The player as playback now is. */
function draw(): void {
  cleanup();
  render(
    <SkyfieldPlayer
      playback={getSkyfieldPlayback()}
      timestamp="2026-12-01 00:00"
    />,
  );
}

function press(name: string): void {
  fireEvent.click(screen.getByRole("button", { name }));
}

describe(SkyfieldPlayer, () => {
  // The playback store is module-level, so it would reach later test files.
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    setSkyfieldPlaybackSpeed("1d");
  });

  it("applies its class name", () => {
    cleanup();
    render(
      <SkyfieldPlayer
        className="skyfield-player"
        playback={getSkyfieldPlayback()}
        timestamp="2026-12-01 00:00"
      />,
    );

    expect(screen.getByTestId("skyfield-player").className).toBe(
      "skyfield-player",
    );
    expect(screen.getByText("2026-12-01")).toBeDefined();
    expect(screen.getByText("00:00")).toBeDefined();
  });

  it("plays and pauses", () => {
    setSkyfieldPlaybackRange(1, 1000);
    draw();
    press("Play range");

    expect(getSkyfieldPlayback().playing).toBe(true);

    draw();
    press("Pause playback");

    expect(getSkyfieldPlayback().playing).toBe(false);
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
