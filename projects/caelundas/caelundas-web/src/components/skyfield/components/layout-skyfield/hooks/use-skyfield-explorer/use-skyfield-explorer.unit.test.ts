import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, onTestFinished, vi } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldOptions,
  createSkyfieldScene,
  createSkyfieldView,
} from "../../../../../../../testing/browser/skyfield-scene";
import { createBareSky } from "../../../../../../../testing/calendar/calendar-api/calendar-sky";
import { createSearchWrapper } from "../../../../../../../testing/render-with-search";
import { useSkyfieldCamera } from "../../../../hooks/use-skyfield-camera/use-skyfield-camera";
import { useSkyfieldStore } from "../../../../hooks/use-skyfield-store/use-skyfield-store";
import { useSkyfieldTarget } from "../../../../hooks/use-skyfield-target/use-skyfield-target";
import {
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
} from "../../../../hooks/use-skyfield/skyfield.constants";
import { useSkyfieldProjection } from "../../../skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";

import { useSkyfieldHitIndex } from "./hooks/use-skyfield-hit-index/use-skyfield-hit-index";
import { useSkyfieldExplorer } from "./use-skyfield-explorer";

import type { SearchWrapper } from "../../../../../../../testing/render-with-search";
import type { SkyfieldCameraPose } from "../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldCommitted } from "../../../../hooks/use-skyfield/use-skyfield.types";
import type { PointerEvent, ReactNode } from "react";

const { projectSkyPoint, unprojectScreenPoint } = renderHook(() =>
  useSkyfieldProjection(),
).result.current;
const {
  getSkyfieldDrawing,
  publishSkyfieldCameraPose,
  publishSkyfieldDetails,
  publishSkyfieldDrawing,
  publishSkyfieldProjection,
  subscribeLiveSkyfieldCamera,
} = renderHook(() => useSkyfieldStore()).result.current;

function ExplorerHost(): ReactNode {
  const explorer = useExplorer();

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

const OPTIONS = createSkyfieldOptions({ interactive: true });

/** The explorer over a sky the camera draws. */
function FollowingHost(): ReactNode {
  useSkyfieldCamera({ options: OPTIONS, sky: MARS_SKY });

  return createElement(ExplorerHost);
}

/** How far Mars is drawn from the middle of its 1000 by 800 sky. */
function marsOffCenter(): number {
  const drawing = getSkyfieldDrawing();
  const mars = drawing?.scene.bodies.find((body) => body.slug === "mars");
  const at = drawing && mars && projectSkyPoint(drawing.frame, mars.point);

  return Math.hypot((at?.x ?? Number.NaN) - 500, (at?.y ?? Number.NaN) - 400);
}

/** The explorer beside a button that picks the linked target again. */
function PickAgainHost(): ReactNode {
  const { focus } = useSkyfieldTarget();

  return createElement(
    "div",
    null,
    createElement(
      "button",
      {
        onClick: () => {
          focus({ kind: "body", slug: "mars" });
        },
        type: "button",
      },
      "Pick Mars",
    ),
    createElement(ExplorerHost),
  );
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

/** Mars 50 pixels right of and below the plane's pole. */
const MARS_SKY: SkyfieldCommitted = {
  bodies: [
    {
      color: "#ffffff",
      declinationDegrees: 80,
      eclipticLongitudeDegrees: 0,
      glyph: "",
      name: "Mars",
      radius: 7,
      rightAscensionHours: 9,
      signDegrees: 0,
      signName: "Aries",
      slug: "mars",
    },
  ],
  interactive: true,
  sky: createBareSky(120),
};

/** Presses and lifts the primary button at a point. */
async function click(surface: HTMLElement, at: number): Promise<void> {
  const point = { button: 0, clientX: at, clientY: at, pointerId: 1 };

  fireEvent.pointerDown(surface, point);
  fireEvent.pointerUp(surface, point);
  await settle(0);
}

/** A finger on the glass, the first one down the primary. */
function finger(
  pointerId: number,
  clientX: number,
  clientY = 400,
): Readonly<{
  button: number;
  clientX: number;
  clientY: number;
  isPrimary: boolean;
  pointerId: number;
  pointerType: string;
}> {
  return {
    button: 0,
    clientX,
    clientY,
    isPrimary: pointerId === 1,
    pointerId,
    pointerType: "touch",
  };
}

/** Publishes a drawn sky with one body under a point of the page. */
function publishBody(slug: string, x: number, y: number, poleY = 300): void {
  const frame = createSkyfieldFrame({
    origin: { x: 400, y: poleY },
    scale: 400,
  });

  publishSkyfieldProjection({
    canvas: document.createElement("canvas"),
    view: createSkyfieldView(
      createSkyfieldScene(
        {},
        {
          bodies: [
            {
              color: "#ffffff",
              name: slug,
              point: unprojectScreenPoint(frame, { x, y }) ?? [0, 0],
              radius: 7,
              slug,
            },
          ],
        },
      ),
      frame,
    ),
    wheelShapes: [],
  });
}

/** The explorer on a mounted surface over that sky, with fake timers. */
async function renderExplorer(
  search: Readonly<Record<string, unknown>>,
): Promise<{
  getSearch: SearchWrapper["getSearch"];
  poses: ReturnType<
    typeof vi.fn<(pose: SkyfieldCameraPose, gesture?: string) => void>
  >;
  setSearch: SearchWrapper["setSearch"];
  surface: HTMLElement;
  unsubscribe: () => void;
}> {
  const { getSearch, setSearch, wrapper } = await createSearchWrapper(search);

  publishBody("mars", 50, 50);
  vi.useFakeTimers();
  render(createElement(ExplorerHost), { wrapper });
  await settle(0);

  const surface = screen.getByTestId("explorer-host");
  const poses = vi.fn<(pose: SkyfieldCameraPose, gesture?: string) => void>();

  Object.defineProperty(surface, "clientHeight", { value: 900 });
  surface.setPointerCapture = vi.fn<() => void>();

  return {
    getSearch,
    poses,
    setSearch,
    surface,
    unsubscribe: subscribeLiveSkyfieldCamera(poses),
  };
}

/** Lets time pass and navigation land. */
async function settle(milliseconds = 500): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds);
  });
}

const FOCUSED = { layout: "skyfield", "skyfield.focus": "body:mars" };
const ON_SCREEN = {
  altitudeDegrees: 20,
  longitudeDegrees: 10,
  projection: "stereographic",
  zoom: 2,
} as const;

/** The explorer over a hit index of its own, as the layout wires them. */
function useExplorer(): ReturnType<typeof useSkyfieldExplorer> {
  const { readHit } = useSkyfieldHitIndex();

  return useSkyfieldExplorer(readHit);
}

describe(useSkyfieldExplorer, () => {
  afterEach(() => {
    vi.useRealTimers();
    // One gesture is shared, so no sky may outlive its test.
    cleanup();
    document.body.innerHTML = "";
    publishSkyfieldProjection();
    publishSkyfieldDrawing();
    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
    publishSkyfieldCameraPose();
  });

  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({ layout: "skyfield" });
    const { result } = renderHook(() => useSkyfieldExplorer(() => undefined), {
      wrapper,
    });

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
    const cameraListener = vi.fn<(pose: unknown, gesture?: string) => void>();
    const unsubscribe = subscribeLiveSkyfieldCamera(cameraListener);

    const { result } = renderHook(() => useExplorer(), { wrapper });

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

    expect(cameraListener).toHaveBeenCalledWith(expect.any(Object), "release");

    await act(async () => {
      result.current.onPointerUp(pointerEvent({ clientX: 180, clientY: 150 }));
      await Promise.resolve();
    });

    expect(result.current.dragging).toBe(false);

    await waitFor(() => {
      expect(getSearch()["skyfield.lon"]).toBeDefined();
    });

    // Click without dragging focuses clicked body
    publishBody("sun", 50, 50);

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
        drawnConstellations: new Set(),
        drawnStars: new Set(),
        namedStars: [],
      });
    });

    await act(async () => {
      result.current.onPointerDown(pointerEvent({ clientX: 50, clientY: 50 }));
      result.current.onPointerUp(pointerEvent({ clientX: 50, clientY: 50 }));
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(getSearch()["skyfield.focus"]).toBe("body:sun");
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
    // The pole is drawn 400 pixels down the page.
    publishBody("sun", 500, 100, 400);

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

  it("focuses a clicked target in place of the view, and clears it when clicked again", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer({
      layout: "skyfield",
      "skyfield.altBottom": 5,
      "skyfield.lon": 15,
      "skyfield.vFov": 30,
    });

    publishSkyfieldCameraPose(ON_SCREEN);
    await click(surface, 50);

    expect(getSearch()).toStrictEqual(FOCUSED);

    await click(surface, 50);

    expect(getSearch()).toStrictEqual({
      layout: "skyfield",
      "skyfield.altBottom": -25,
      "skyfield.lon": 10,
      "skyfield.vFov": 45,
    });

    unsubscribe();
  });

  it("changes nothing on a click on empty sky, a non-primary button or a cancelled press", async () => {
    const { getSearch, poses, surface, unsubscribe } =
      await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    await click(surface, 400);

    const point = { button: 0, clientX: 50, clientY: 50, pointerId: 1 };

    fireEvent.pointerDown(surface, { ...point, button: 2 });
    fireEvent.pointerUp(surface, { ...point, button: 2 });
    fireEvent.pointerDown(surface, point);
    fireEvent.pointerCancel(surface, point);
    // Nothing is left to drag
    fireEvent.pointerMove(surface, { ...point, clientX: 90 });
    fireEvent.pointerUp(surface, point);
    // A shorter move than 4 pixels is a click, not a drag
    fireEvent.pointerDown(surface, { ...point, clientX: 400, clientY: 400 });
    fireEvent.pointerMove(surface, { ...point, clientX: 402, clientY: 401 });
    fireEvent.pointerUp(surface, { ...point, clientX: 402, clientY: 401 });
    await settle();

    expect(poses).not.toHaveBeenCalled();
    expect(getSearch()).toStrictEqual(FOCUSED);

    unsubscribe();
  });

  it("changes nothing on a two-finger tap, whichever finger lifts first", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer(FOCUSED);
    const finger = {
      button: 0,
      clientX: 400,
      clientY: 400,
      pointerType: "touch",
    };
    const first = { ...finger, isPrimary: true, pointerId: 1 };
    // The second finger lands on Mars, which a tap of its own would clear.
    const second = { ...finger, clientX: 50, clientY: 50, pointerId: 2 };

    for (const lifts of [
      [second, first],
      [first, second],
    ]) {
      fireEvent.pointerDown(surface, first);
      fireEvent.pointerDown(surface, second);

      for (const lifted of lifts) {
        fireEvent.pointerUp(surface, lifted);
      }

      await settle();

      expect(getSearch()).toStrictEqual(FOCUSED);
    }

    // One finger alone still taps.
    fireEvent.pointerDown(surface, { ...second, isPrimary: true });
    fireEvent.pointerUp(surface, { ...second, isPrimary: true });
    await settle();

    expect(getSearch()).not.toStrictEqual(FOCUSED);

    unsubscribe();
  });

  it.each(["mouse", "touch"])(
    "ignores the %s click that closes an open menu, and takes the next",
    async (pointerType) => {
      const { getSearch, surface, unsubscribe } = await renderExplorer({
        layout: "skyfield",
      });
      const point = {
        button: 0,
        clientX: 50,
        clientY: 50,
        isPrimary: true,
        pointerId: 1,
        pointerType,
      };
      const overlay = document.createElement("div");
      onTestFinished(() => {
        overlay.remove();
      });
      const press = async (): Promise<void> => {
        fireEvent.pointerDown(surface, point);
        // Closed by its own listener while the press is still down
        overlay.remove();
        fireEvent.pointerUp(surface, point);
        await settle();
      };

      overlay.setAttribute("role", "dialog");
      document.body.append(overlay);
      await press();

      expect(getSearch()["skyfield.focus"]).toBeUndefined();

      await press();

      expect(getSearch()).toStrictEqual(FOCUSED);

      // The same on the focused target, which a click would clear
      document.body.append(overlay);
      await press();

      expect(getSearch()).toStrictEqual(FOCUSED);

      // Still animating out, it is no longer open
      overlay.toggleAttribute("data-closed", true);
      document.body.append(overlay);
      await press();

      expect(getSearch()["skyfield.focus"]).toBeUndefined();

      unsubscribe();
    },
  );

  it.each(["mouse", "touch"])(
    "pans on a %s drag begun while a menu is open",
    async (pointerType) => {
      const { getSearch, surface, unsubscribe } = await renderExplorer(FOCUSED);
      const point = {
        button: 0,
        clientX: 400,
        clientY: 400,
        isPrimary: true,
        pointerId: 1,
        pointerType,
      };
      const overlay = document.createElement("div");
      onTestFinished(() => {
        overlay.remove();
      });

      overlay.setAttribute("role", "menu");
      document.body.append(overlay);
      fireEvent.pointerDown(surface, point);
      overlay.remove();
      fireEvent.pointerMove(surface, { ...point, clientX: 460 });
      fireEvent.pointerUp(surface, { ...point, clientX: 460 });
      await settle();

      expect(getSearch()["skyfield.lon"]).toBeDefined();
      expect(getSearch()["skyfield.focus"]).toBeUndefined();

      unsubscribe();
    },
  );

  it("ends on the target clicked while a scroll waits to be written", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer({
      layout: "skyfield",
    });

    fireEvent.wheel(surface, { deltaX: 30, deltaY: 20 });
    await settle(50);
    await click(surface, 50);
    await settle();

    expect(getSearch()).toStrictEqual(FOCUSED);

    unsubscribe();
  });

  it("focuses what is clicked beside a sheet that leaves the sky in use", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer({
      layout: "skyfield",
    });
    const sheet = document.createElement("div");
    const popup = document.createElement("div");

    sheet.dataset["modal"] = "false";
    popup.setAttribute("role", "dialog");
    sheet.append(popup);
    document.body.append(sheet);
    await click(surface, 50);
    await settle();

    expect(getSearch()).toStrictEqual(FOCUSED);

    unsubscribe();
  });

  it("focuses again, not clears, a target clicked before its release was written", async () => {
    const { getSearch, poses, surface, unsubscribe } =
      await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.wheel(surface, { deltaX: 30, deltaY: 20 });
    await settle(50);
    await click(surface, 50);
    await settle();

    expect(poses.mock.calls.at(-1)?.[1]).toBe("follow");
    expect(getSearch()).toStrictEqual(FOCUSED);

    unsubscribe();
  });

  it("drags from the pose on screen when it first moves, and releases the focus", async () => {
    const { getSearch, poses, surface, unsubscribe } =
      await renderExplorer(FOCUSED);
    const point = { button: 0, clientX: 400, clientY: 400, pointerId: 1 };

    publishSkyfieldCameraPose({ ...ON_SCREEN, altitudeDegrees: 0 });
    fireEvent.pointerDown(surface, point);
    // Playback moved the camera before the drag did
    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.pointerMove(surface, { ...point, clientY: 420 });

    expect(poses).toHaveBeenCalledExactlyOnceWith(
      { altitudeDegrees: 21, longitudeDegrees: 10, zoom: 2 },
      "release",
    );

    fireEvent.pointerUp(surface, { ...point, clientY: 420 });
    await settle();

    expect(getSearch()).toStrictEqual({
      layout: "skyfield",
      "skyfield.altBottom": -24,
      "skyfield.lon": 10,
      "skyfield.vFov": 45,
    });

    unsubscribe();
  });

  it("keeps the focus through a pinch, writing only the field of view", async () => {
    const { getSearch, poses, surface, unsubscribe } =
      await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.wheel(surface, { ctrlKey: true, deltaY: -40 });

    expect(poses.mock.calls.at(-1)?.[1]).toBe("zoom");

    await settle();

    expect(getSearch()).toStrictEqual({ ...FOCUSED, "skyfield.vFov": 40.7 });

    // The default zoom is written, or the target's own would return
    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.wheel(surface, {
      ctrlKey: true,
      deltaY: Math.log(2) / 0.0025,
    });
    await settle();

    expect(getSearch()).toStrictEqual({ ...FOCUSED, "skyfield.vFov": 90 });

    unsubscribe();
  });

  it("stays released through a pinch right after a scroll", async () => {
    const { getSearch, poses, surface, unsubscribe } =
      await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.wheel(surface, { deltaX: 0, deltaY: -20 });
    await settle(50);
    fireEvent.wheel(surface, { ctrlKey: true, deltaY: -40 });

    expect(poses.mock.calls.at(-1)?.[1]).toBe("release");

    await settle();

    expect(getSearch()).toStrictEqual({
      layout: "skyfield",
      "skyfield.altBottom": -24,
      "skyfield.lon": 10,
      "skyfield.vFov": 40.7,
    });

    unsubscribe();
  });

  it("releases from the zoomed pose on screen when a scroll follows a pinch", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.wheel(surface, { ctrlKey: true, deltaY: -40 });
    await settle(50);
    // The camera followed on, zoomed
    publishSkyfieldCameraPose({
      altitudeDegrees: 30,
      longitudeDegrees: 20,
      projection: "stereographic",
      zoom: 3,
    });
    fireEvent.wheel(surface, { deltaX: 0, deltaY: -30 });
    await settle();

    expect(getSearch()).toStrictEqual({
      layout: "skyfield",
      "skyfield.altBottom": -14,
      "skyfield.lon": 20,
      "skyfield.vFov": 30,
    });

    unsubscribe();
  });

  it("follows the target again after a click that caught an unwritten scroll", async () => {
    const { getSearch, wrapper } = await createSearchWrapper(FOCUSED);

    vi.stubGlobal("innerWidth", 1000);
    vi.stubGlobal("innerHeight", 800);
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });

    await act(async () => {
      render(createElement(FollowingHost), { wrapper });
      await Promise.resolve();
    });

    publishBody("mars", 50, 50);

    await waitFor(() => {
      expect(marsOffCenter()).toBeLessThan(1);
    });

    const surface = screen.getByTestId("explorer-host");
    const point = { button: 0, clientX: 50, clientY: 50, pointerId: 1 };

    surface.setPointerCapture = vi.fn<() => void>();
    // The surface has no height here, so a pixel is a whole field of view.
    fireEvent.wheel(surface, { deltaX: 0, deltaY: 1 });

    expect(marsOffCenter()).toBeGreaterThan(100);

    fireEvent.pointerDown(surface, point);
    fireEvent.pointerUp(surface, point);

    await waitFor(() => {
      expect(marsOffCenter()).toBeLessThan(1);
    });

    expect(getSearch()).toStrictEqual(FOCUSED);
  });

  it.each([
    ["another target picked", { ...FOCUSED, "skyfield.focus": "body:venus" }],
    ["the focus cleared", { layout: "skyfield" }],
  ])(
    "drops a waiting scroll once the link has %s elsewhere",
    async (_change, next) => {
      const { getSearch, setSearch, surface, unsubscribe } =
        await renderExplorer(FOCUSED);

      publishSkyfieldCameraPose(ON_SCREEN);
      fireEvent.wheel(surface, { deltaX: 30, deltaY: 20 });
      await settle(50);
      await setSearch(next);
      await settle();

      expect(getSearch()).toStrictEqual(next);

      unsubscribe();
    },
  );

  it("drops a waiting pinch once the focus changes elsewhere", async () => {
    const { getSearch, setSearch, surface, unsubscribe } =
      await renderExplorer(FOCUSED);
    const next = { ...FOCUSED, "skyfield.focus": "body:venus" };

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.wheel(surface, { ctrlKey: true, deltaY: -40 });
    await settle(50);
    await setSearch(next);
    await settle();

    expect(getSearch()).toStrictEqual(next);

    unsubscribe();
  });

  it("drops a waiting scroll when the linked target is picked again", async () => {
    const { getSearch, wrapper } = await createSearchWrapper(FOCUSED);

    vi.useFakeTimers();
    render(createElement(PickAgainHost), { wrapper });
    await settle(0);

    const surface = screen.getByTestId("explorer-host");

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.wheel(surface, { deltaX: 30, deltaY: 20 });
    await settle(50);
    fireEvent.click(screen.getByRole("button", { name: "Pick Mars" }));
    await settle();

    expect(getSearch()).toStrictEqual(FOCUSED);
  });

  it("keeps a second scroll made while the first one's release reaches the link", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.wheel(surface, { deltaX: 0, deltaY: -20 });
    act(() => {
      vi.advanceTimersByTime(150);
      // The camera shows the first scroll, its link not yet rendered
      publishSkyfieldCameraPose({ ...ON_SCREEN, altitudeDegrees: 21 });
      fireEvent.wheel(surface, { deltaX: 0, deltaY: -20 });
    });
    await settle();

    expect(getSearch()["skyfield.focus"]).toBeUndefined();
    expect(getSearch()["skyfield.altBottom"]).toBe(-23);

    unsubscribe();
  });

  it.each([
    ["spread to twice the distance", 500, 22.5],
    ["closed to half", 200, 90],
    ["spread past the limit", 100_000, MINIMUM_FIELD_OF_VIEW_DEGREES],
    ["closed past the limit", 101, MAXIMUM_FIELD_OF_VIEW_DEGREES],
  ])(
    "zooms fingers %s, keeping the focus",
    async (_gesture, to, fieldOfView) => {
      const { getSearch, poses, surface, unsubscribe } =
        await renderExplorer(FOCUSED);

      publishSkyfieldCameraPose(ON_SCREEN);
      fireEvent.pointerDown(surface, finger(1, 100));
      fireEvent.pointerDown(surface, finger(2, 300));
      fireEvent.pointerMove(surface, finger(2, to));

      expect(poses.mock.calls.at(-1)?.[1]).toBe("zoom");

      fireEvent.pointerUp(surface, finger(2, to));
      await settle(0);

      expect(getSearch()).toStrictEqual({
        ...FOCUSED,
        "skyfield.vFov": fieldOfView,
      });

      unsubscribe();
    },
  );

  it.each([
    ["first", 1, 2],
    ["second", 2, 1],
  ])(
    "neither pans nor clicks with the finger left when the %s lifts",
    async (_which, lifted, left) => {
      const { getSearch, poses, surface, unsubscribe } =
        await renderExplorer(FOCUSED);

      publishSkyfieldCameraPose(ON_SCREEN);
      // Both on Mars, which a tap would clear
      fireEvent.pointerDown(surface, finger(1, 50, 50));
      fireEvent.pointerDown(surface, finger(2, 50, 60));
      fireEvent.pointerUp(surface, finger(lifted, 50, 50));
      fireEvent.pointerMove(surface, finger(left, 250, 250));
      fireEvent.pointerUp(surface, finger(left, 50, 50));
      await settle();

      expect(poses).not.toHaveBeenCalled();
      expect(getSearch()).toStrictEqual(FOCUSED);

      // A tap works again
      fireEvent.pointerDown(surface, finger(1, 50, 50));
      fireEvent.pointerUp(surface, finger(1, 50, 50));
      await settle();

      expect(getSearch()["skyfield.focus"]).toBeUndefined();

      // And so does a drag
      fireEvent.pointerDown(surface, finger(1, 400));
      fireEvent.pointerMove(surface, finger(1, 460));
      fireEvent.pointerUp(surface, finger(1, 460));
      await settle();

      expect(getSearch()["skyfield.lon"]).toBeDefined();

      unsubscribe();
    },
  );

  it("ends a pinch on pointercancel, writing its zoom", async () => {
    const { getSearch, poses, surface, unsubscribe } =
      await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.pointerDown(surface, finger(1, 100));
    fireEvent.pointerDown(surface, finger(2, 300));
    fireEvent.pointerMove(surface, finger(2, 500));
    fireEvent.pointerCancel(surface, finger(1, 100));
    await settle(0);

    expect(getSearch()).toStrictEqual({ ...FOCUSED, "skyfield.vFov": 22.5 });

    poses.mockClear();
    fireEvent.pointerMove(surface, finger(2, 900));
    fireEvent.pointerCancel(surface, finger(2, 900));

    expect(poses).not.toHaveBeenCalled();

    // A second finger put back pinches afresh
    fireEvent.pointerDown(surface, finger(1, 100));
    fireEvent.pointerDown(surface, finger(2, 300));
    fireEvent.pointerUp(surface, finger(2, 300));
    fireEvent.pointerDown(surface, finger(3, 300));
    fireEvent.pointerMove(surface, finger(3, 500));

    expect(poses).toHaveBeenCalledTimes(1);

    unsubscribe();
  });

  it("changes nothing with a third finger", async () => {
    const { getSearch, poses, surface, unsubscribe } =
      await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.pointerDown(surface, finger(1, 100));
    fireEvent.pointerDown(surface, finger(2, 300));
    fireEvent.pointerDown(surface, finger(3, 50, 50));
    fireEvent.pointerMove(surface, finger(3, 700));
    fireEvent.pointerUp(surface, finger(3, 50, 50));
    await settle();

    expect(poses).not.toHaveBeenCalled();
    expect(getSearch()).toStrictEqual(FOCUSED);

    fireEvent.pointerMove(surface, finger(2, 500));

    expect(poses.mock.calls.at(-1)?.[0].zoom).toBe(4);

    unsubscribe();
  });

  it("zooms from the pan the first finger made before the second landed", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer(FOCUSED);

    publishSkyfieldCameraPose(ON_SCREEN);
    fireEvent.pointerDown(surface, finger(1, 100));
    fireEvent.pointerMove(surface, finger(1, 100, 420));
    fireEvent.pointerDown(surface, finger(2, 300, 420));
    fireEvent.pointerMove(surface, finger(2, 500, 420));
    fireEvent.pointerUp(surface, finger(1, 100, 420));
    fireEvent.pointerUp(surface, finger(2, 500, 420));
    await settle();

    expect(getSearch()).toStrictEqual({
      layout: "skyfield",
      "skyfield.altBottom": -24,
      "skyfield.lon": 10,
      "skyfield.vFov": 22.5,
    });

    unsubscribe();
  });

  it("does not zoom fingers that land on one point", async () => {
    const { poses, surface, unsubscribe } = await renderExplorer(FOCUSED);

    fireEvent.pointerDown(surface, finger(1, 100));
    fireEvent.pointerDown(surface, finger(2, 100));
    fireEvent.pointerMove(surface, finger(2, 300));

    expect(poses).not.toHaveBeenCalled();

    unsubscribe();
  });

  it("forgets a finger never seen to lift once a new first finger lands", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer(FOCUSED);

    fireEvent.pointerDown(surface, finger(1, 100));
    fireEvent.pointerDown(surface, { ...finger(5, 400), isPrimary: true });
    fireEvent.pointerMove(surface, finger(5, 460));
    fireEvent.pointerUp(surface, finger(5, 460));
    await settle();

    expect(getSearch()["skyfield.lon"]).toBeDefined();

    unsubscribe();
  });

  it("ignores a press that closed a menu though another finger lands off the sky", async () => {
    const { getSearch, surface, unsubscribe } = await renderExplorer({
      layout: "skyfield",
    });
    const overlay = document.createElement("div");
    onTestFinished(() => {
      overlay.remove();
    });

    overlay.setAttribute("role", "menu");
    document.body.append(overlay);
    fireEvent.pointerDown(surface, finger(1, 50, 50));
    overlay.remove();
    fireEvent.pointerDown(document.body, finger(2, 700));
    fireEvent.pointerUp(surface, finger(1, 50, 50));
    await settle();

    expect(getSearch()["skyfield.focus"]).toBeUndefined();

    unsubscribe();
  });
});
