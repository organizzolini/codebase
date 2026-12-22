import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../../../testing/render-with-search";
import { publishSkyfieldDetails } from "../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import {
  getSkyfieldPlaybackClockMs,
  resetSkyfieldPlayback,
  toggleSkyfieldPlayback,
} from "./hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { LayoutSkyfield } from "./layout-skyfield";

import type { ToolbarNavigation } from "../../../../../layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { DateRangeValue } from "../../../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";

describe(LayoutSkyfield, () => {
  afterEach(() => {
    resetSkyfieldPlayback();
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
    const onNavigationChange = vi.fn<(navigation: ToolbarNavigation) => void>();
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
      toggleSkyfieldPlayback();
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

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.innerHTML =
      '<g data-skyfield-spin=""><g data-body="sun" data-x="120" data-y="120"></g></g>';
    document.body.append(svg);

    const spin = svg.querySelector("[data-skyfield-spin]");

    if (spin !== null) {
      const identity = {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        e: 0,
        f: 0,
        inverse() {
          return this;
        },
      };

      Object.defineProperty(spin, "getScreenCTM", {
        configurable: true,
        value: () => identity,
      });
      Object.defineProperty(globalThis, "SVGGraphicsElement", {
        configurable: true,
        value: SVGElement,
      });
    }

    try {
      const surface = screen.getByTestId("skyfield-explorer-surface");

      expect(surface.className).toContain("cursor-grab");

      fireEvent.pointerDown(surface, {
        button: 0,
        clientX: 120,
        clientY: 120,
        pointerId: 1,
      });

      expect(surface.className).toContain("cursor-grabbing");

      fireEvent.pointerUp(surface, {
        clientX: 120,
        clientY: 120,
        pointerId: 1,
      });
      fireEvent.pointerMove(surface, {
        clientX: 120,
        clientY: 120,
      });

      expect(screen.getByTestId("skyfield-hover-card")).toBeDefined();
    } finally {
      svg.remove();
    }
  });
});
