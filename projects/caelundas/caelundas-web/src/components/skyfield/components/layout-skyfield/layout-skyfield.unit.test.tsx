import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createSkyfieldScene,
  createSkyfieldView,
} from "../../../../../testing/browser/skyfield-scene";
import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../testing/render-with-search";
import { useSkyfieldStore } from "../../hooks/use-skyfield-store/use-skyfield-store";

import { useSkyfieldPlayback } from "./hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { LayoutSkyfield } from "./layout-skyfield";

import type {
  DateRangeNavigation,
  DateRangeValue,
} from "@codebase/presentation";

const {
  getSkyfieldPlaybackClockMs,
  playbackTools,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  subscribeSkyfieldPlaybackFrame,
  toggleSkyfieldPlayback,
} = renderHook(() => useSkyfieldPlayback()).result.current;
const { publishSkyfieldDetails, publishSkyfieldProjection } = renderHook(() =>
  useSkyfieldStore(),
).result.current;

describe(LayoutSkyfield, () => {
  afterEach(() => {
    resetSkyfieldPlayback(playbackTools);
    publishSkyfieldProjection();
    vi.useRealTimers();
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });

    render(<LayoutSkyfield className="layout-skyfield" />, { wrapper });
    await screen.findByTestId("layout-skyfield");

    expect(screen.getByTestId("layout-skyfield").className).toBe(
      "layout-skyfield",
    );
  });

  it("syncs the selected date range to playback and advances smoothly while playing", async () => {
    const onRangeChange = vi.fn<(range: DateRangeValue) => void>();
    const onNavigationChange =
      vi.fn<(navigation: DateRangeNavigation) => void>();
    const anchor = new Date("2026-12-01T00:00:00.000Z");

    await renderWithSearch(
      <LayoutSkyfield
        anchor={anchor}
        lastDay="2026-12-31"
        onNavigationChange={onNavigationChange}
        onRangeChange={onRangeChange}
        timeZone="UTC"
      />,
      { layout: "skyfield" },
    );

    expect(screen.getByTestId("skyfield-explorer-surface")).toBeDefined();

    await waitFor(() => {
      expect(onNavigationChange).toHaveBeenCalledWith(
        expect.objectContaining({ title: "2026-12-01 – 2026-12-31" }),
      );
    });

    expect(getSkyfieldPlaybackClockMs()).toBe(
      Date.parse("2026-12-01T00:00:00.000Z"),
    );

    let frameCallback: FrameRequestCallback | undefined;

    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation(
      (callback) => {
        frameCallback = callback;

        return 1;
      },
    );
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});

    act(() => {
      toggleSkyfieldPlayback(playbackTools);
    });

    act(() => {
      frameCallback?.(performance.now() + 50);
    });

    expect(getSkyfieldPlaybackClockMs()).toBeGreaterThan(
      Date.parse("2026-12-01T00:00:00.000Z"),
    );

    act(() => {
      publishSkyfieldDetails({
        bodies: [
          {
            color: "#ffd166",
            declinationDegrees: -22,
            eclipticLongitudeDegrees: 248,
            glyph: "☉\uFE0E",
            name: "Sun",
            radius: 7,
            rightAscensionHours: 16.5,
            signDegrees: 8,
            signName: "Sagittarius",
            slug: "sun",
          },
        ],
        constellations: [],
        drawnConstellations: new Set(),
        drawnStars: new Set(),
        namedStars: [],
      });
    });

    // The Sun at 6h on the equator, 100 pixels right of the pole.
    publishSkyfieldProjection({
      canvas: document.createElement("canvas"),
      view: createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            bodies: [
              {
                color: "#ffd166",
                name: "Sun",
                point: [6, 0],
                radius: 7,
                slug: "sun",
              },
            ],
          },
        ),
      ),
      wheelShapes: [],
    });

    const surface = screen.getByTestId("skyfield-explorer-surface");

    surface.setPointerCapture = vi.fn<() => void>();

    expect(surface.className).toContain("cursor-grab");

    fireEvent.pointerDown(surface, {
      button: 0,
      clientX: 500,
      clientY: 300,
      pointerId: 1,
    });

    expect(surface.className).toContain("cursor-grabbing");

    fireEvent.pointerUp(surface, {
      clientX: 500,
      clientY: 300,
      pointerId: 1,
    });
    fireEvent.pointerMove(surface, { clientX: 500, clientY: 300 });

    expect(screen.getByTestId("skyfield-hover-card")).toBeDefined();
  });

  it("leaves nothing waiting for a playback frame when it goes while playing", async () => {
    let frameCallback: FrameRequestCallback | undefined;

    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const view = render(<LayoutSkyfield timeZone="UTC" />, { wrapper });
    await screen.findByTestId("layout-skyfield");
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation(
      (callback) => {
        frameCallback = callback;

        return 1;
      },
    );
    vi.spyOn(globalThis, "cancelAnimationFrame").mockImplementation(() => {});
    setSkyfieldPlaybackRange(0, 86_400_000);
    act(() => {
      toggleSkyfieldPlayback(playbackTools);
    });
    act(() => {
      frameCallback?.(performance.now() + 50);
    });

    const listener = vi.fn<(elapsedSeconds?: number) => void>();
    const unsubscribe = subscribeSkyfieldPlaybackFrame(listener);

    view.unmount();

    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    vi.restoreAllMocks();
  });
});
