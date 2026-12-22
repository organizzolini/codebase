import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import {
  publishSkyfieldDetails,
  subscribeLiveSkyfieldCamera,
} from "../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import { useSkyfieldExplorer } from "./use-skyfield-explorer";

import type { PointerEvent, ReactNode } from "react";

const IDENTITY_MATRIX = {
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  e: 0,
  f: 0,
  inverse() {
    return this;
  },
} as unknown as DOMMatrix;

function ExplorerHost(): ReactNode {
  const explorer = useSkyfieldExplorer();

  return createElement("div", {
    "data-testid": "explorer-host",
    onPointerCancel: explorer.onPointerCancel,
    onPointerDown: explorer.onPointerDown,
    onPointerLeave: explorer.onPointerLeave,
    onPointerMove: explorer.onPointerMove,
    onPointerUp: explorer.onPointerUp,
    ref: explorer.surfaceRef,
  });
}

function pointerEvent(
  overrides: Partial<{
    button: number;
    clientX: number;
    clientY: number;
    pointerId: number;
  }> = {},
): PointerEvent<HTMLDivElement> {
  return {
    button: 0,
    clientX: 0,
    clientY: 0,
    currentTarget: {
      setPointerCapture: vi.fn<() => void>(),
    } as unknown as HTMLDivElement,
    pointerId: 1,
    ...overrides,
  } as unknown as PointerEvent<HTMLDivElement>;
}

describe(useSkyfieldExplorer, () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
    publishSkyfieldDetails({ bodies: [], constellations: [] });
  });

  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(() => useSkyfieldExplorer(), { wrapper });

    expect(result.current).toStrictEqual({
      dragging: false,
      hovered: undefined,
      onPointerCancel: expect.any(Function) as unknown,
      onPointerDown: expect.any(Function) as unknown,
      onPointerLeave: expect.any(Function) as unknown,
      onPointerMove: expect.any(Function) as unknown,
      onPointerUp: expect.any(Function) as unknown,
      surfaceRef: { current: null },
    });
  });

  it("pans on drag, ignores non-primary buttons, and focuses a clicked body", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
    });
    const cameraListener = vi.fn<(pose: unknown) => void>();
    const unsubscribe = subscribeLiveSkyfieldCamera(cameraListener);

    const { result } = renderHook(() => useSkyfieldExplorer(), { wrapper });

    // Non-primary button does not start drag
    act(() => {
      result.current.onPointerDown(pointerEvent({ button: 2 }));
      result.current.onPointerUp(pointerEvent({ pointerId: 99 }));
    });

    expect(result.current.dragging).toBe(false);

    // Drag < 4px does not move, drag >= 4px pans and commits on release
    act(() => {
      result.current.onPointerDown(
        pointerEvent({ clientX: 100, clientY: 100 }),
      );
      result.current.onPointerMove(
        pointerEvent({ clientX: 101, clientY: 101 }),
      );
      result.current.onPointerMove(
        pointerEvent({ clientX: 160, clientY: 140 }),
      );
      result.current.onPointerMove(
        pointerEvent({ clientX: 180, clientY: 150 }),
      );
    });

    expect(cameraListener).toHaveBeenCalledWith(expect.any(Object), undefined);

    await act(async () => {
      result.current.onPointerUp(pointerEvent({ clientX: 180, clientY: 150 }));
      await Promise.resolve();
    });

    expect(result.current.dragging).toBe(false);

    await waitFor(() => {
      expect(getSearch()["skyfield.lon"]).toBeDefined();
    });

    // Click without dragging focuses clicked body
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.innerHTML =
      '<g data-skyfield-spin="" data-skyfield-lst="120"><g data-body="sun" data-x="50" data-y="50"></g></g>';
    document.body.append(svg);

    const spin = svg.querySelector("[data-skyfield-spin]");

    if (spin !== null) {
      Object.defineProperty(spin, "getScreenCTM", {
        configurable: true,
        value: () => IDENTITY_MATRIX,
      });
      Object.defineProperty(globalThis, "SVGGraphicsElement", {
        configurable: true,
        value: SVGElement,
      });
    }

    act(() => {
      publishSkyfieldDetails({
        bodies: [
          {
            color: "#ffd166",
            declinationDegrees: 20,
            eclipticLongitudeDegrees: 90,
            glyph: "☉\uFE0E",
            name: "Sun",
            radius: 7,
            rightAscensionHours: 6,
            signDegrees: 0,
            signName: "Cancer",
            slug: "sun",
          },
        ],
        constellations: [],
      });
    });

    await act(async () => {
      result.current.onPointerDown(pointerEvent({ clientX: 50, clientY: 50 }));
      result.current.onPointerUp(pointerEvent({ clientX: 50, clientY: 50 }));
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(getSearch()["skyfield.vFov"]).toBe(50);
    });

    // Click on empty sky does nothing, hover move hits body
    await act(async () => {
      result.current.onPointerDown(
        pointerEvent({ clientX: 400, clientY: 400 }),
      );
      result.current.onPointerUp(pointerEvent({ clientX: 400, clientY: 400 }));
      result.current.onPointerMove(
        pointerEvent({ clientX: 50, clientY: 50, pointerId: 9 }),
      );
      await Promise.resolve();
    });

    expect(result.current.hovered?.body?.slug).toBe("sun");

    unsubscribe();
  });

  it("handles wheel pan, wheel pinch-zoom, and debounced URL commits on a mounted surface", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
    });

    vi.useFakeTimers();

    render(createElement(ExplorerHost), { wrapper });

    const surface = screen.getByTestId("explorer-host");

    Object.defineProperty(surface, "clientHeight", { value: 900 });

    await act(async () => {
      fireEvent.wheel(surface, { ctrlKey: true, deltaY: -80 });
      fireEvent.wheel(surface, { deltaX: 30, deltaY: 20 });
      vi.advanceTimersByTime(200);
      await Promise.resolve();
    });

    vi.useRealTimers();
    await waitFor(() => {
      expect(getSearch()["skyfield.vFov"]).toBeDefined();
      expect(getSearch()["skyfield.lon"]).toBeDefined();
    });

    // Zero-delta wheel from default coordinates clears all three URL parameters to undefined
    const defaults = await createSearchWrapper({ layout: "skyfield" });

    vi.useFakeTimers();

    const defaultView = render(createElement(ExplorerHost), {
      wrapper: defaults.wrapper,
    });
    const defaultSurface = defaultView.getAllByTestId("explorer-host").at(-1);

    if (defaultSurface !== undefined) {
      Object.defineProperty(defaultSurface, "clientHeight", { value: 900 });

      await act(async () => {
        fireEvent.wheel(defaultSurface, { deltaX: 0, deltaY: 0 });
        vi.advanceTimersByTime(200);
        await Promise.resolve();
      });
    }

    vi.useRealTimers();
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
    });

    expect(defaults.getSearch()["skyfield.altBottom"]).toBeUndefined();
    expect(defaults.getSearch()["skyfield.lon"]).toBeUndefined();
    expect(defaults.getSearch()["skyfield.vFov"]).toBeUndefined();
  });

  it("cancels a pending debounced commit on unmount", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      layout: "skyfield",
    });

    vi.useFakeTimers();

    const view = render(createElement(ExplorerHost), { wrapper });
    const surface = screen.getByTestId("explorer-host");

    Object.defineProperty(surface, "clientHeight", { value: 900 });

    act(() => {
      fireEvent.wheel(surface, { deltaX: 60, deltaY: 40 });
    });

    view.unmount();

    await act(async () => {
      vi.advanceTimersByTime(200);
      await Promise.resolve();
    });

    expect(getSearch()["skyfield.lon"]).toBeUndefined();
    expect(getSearch()["skyfield.altBottom"]).toBeUndefined();
  });

  it("reverses horizontal rotation direction above versus below Polaris for both wheel and drag", async () => {
    const { wrapper } = await createSearchWrapper({
      layout: "skyfield",
      "skyfield.altBottom": 45,
      "skyfield.lon": 0,
      "skyfield.vFov": 450,
    });
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.innerHTML = '<g data-skyfield-spin="" data-skyfield-lst="0"></g>';
    document.body.append(svg);

    const spin = svg.querySelector("[data-skyfield-spin]");

    if (spin !== null) {
      Object.defineProperty(spin, "getScreenCTM", {
        configurable: true,
        value: () =>
          ({
            a: 1,
            b: 0,
            c: 0,
            d: 1,
            e: 500,
            f: 400,
          }) as unknown as DOMMatrix,
      });
      Object.defineProperty(globalThis, "SVGGraphicsElement", {
        configurable: true,
        value: SVGElement,
      });
    }

    const poses: { longitudeDegrees: number }[] = [];
    const unsubscribe = subscribeLiveSkyfieldCamera((pose) => {
      poses.push({ longitudeDegrees: pose.longitudeDegrees });
    });

    render(createElement(ExplorerHost), { wrapper });

    const surface = screen.getByTestId("explorer-host");

    Object.defineProperty(surface, "clientHeight", { value: 900 });

    // Scroll right below Polaris (y = 500 > poleY = 400) decreases longitude
    act(() => {
      fireEvent.wheel(surface, { clientY: 500, deltaX: 40, deltaY: 0 });
    });

    const afterScrollBelow = poses.at(-1)?.longitudeDegrees ?? 0;

    expect(afterScrollBelow).toBeLessThan(0);

    // Same scroll right above Polaris (y = 300 < poleY = 400) reverses direction and restores longitude
    act(() => {
      fireEvent.wheel(surface, { clientY: 300, deltaX: 40, deltaY: 0 });
    });

    expect(poses.at(-1)?.longitudeDegrees).toBeCloseTo(0, 3);

    // Drag right above Polaris decreases longitude (rotating top stars to the right)
    act(() => {
      fireEvent.pointerDown(surface, {
        button: 0,
        clientX: 400,
        clientY: 250,
        pointerId: 1,
      });
      fireEvent.pointerMove(surface, {
        button: 0,
        clientX: 440,
        clientY: 250,
        pointerId: 1,
      });
    });

    expect(poses.at(-1)?.longitudeDegrees).toBeLessThan(0);

    // Drag right below Polaris increases longitude (rotating bottom stars to the right)
    act(() => {
      fireEvent.pointerMove(surface, {
        button: 0,
        clientX: 480,
        clientY: 550,
        pointerId: 1,
      });
    });

    expect(poses.at(-1)?.longitudeDegrees).toBeCloseTo(0, 3);

    unsubscribe();
  });
});
