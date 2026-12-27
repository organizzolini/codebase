import {
  act,
  fireEvent,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { vi } from "vitest";

import { useSkyfieldHitSearch } from "../../../src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search";
import { useSkyfieldHitIndex } from "../../../src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/use-skyfield-hit-index";
import { useSkyfieldPlayback } from "../../../src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldStore } from "../../../src/components/skyfield/hooks/use-skyfield-store/use-skyfield-store";
import { useSkyfieldTargetLinks } from "../../../src/components/skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../src/components/skyfield/hooks/use-skyfield/skyfield.constants";
import { installPageClock, runPageClock } from "../../browser/page-clock";
import { installRecordingContext } from "../../browser/recording-context";
import { dateParameter, sortingParameter } from "../../event-filters";
import { readLinkSearch, renderCalendarRoute } from "../../render-route";

import { drawTargetSky, SKY_ATTRIBUTES, SKY_EVENTS } from "./calendar-sky";

import type { SkyfieldHitItem } from "../../../src/components/skyfield/components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/use-skyfield-hit-index.types";
import type { SkyfieldCameraPose } from "../../../src/components/skyfield/hooks/use-skyfield/skyfield.types";

const { setSkyfieldPlaybackRange } = renderHook(() => useSkyfieldPlayback())
  .result.current;
const { readHitIndex } = renderHook(() => useSkyfieldHitIndex()).result.current;
const { readSkyfieldHitTarget } = renderHook(() => useSkyfieldHitSearch())
  .result.current;
const {
  getSkyfieldCameraPose,
  getSkyfieldDetails,
  getSkyfieldDrawing,
  getSkyfieldProjection,
  publishSkyfieldAlmanac,
  publishSkyfieldDetails,
  publishSkyfieldEvents,
} = renderHook(() => useSkyfieldStore()).result.current;
const { formatSkyfieldTarget } = renderHook(() => useSkyfieldTargetLinks())
  .result.current;

/** The skyfield link on the events' day. */
export const SKY_LINK = `/?layout=skyfield&${dateParameter("2026-03-04", "2026-03-10")}&${sortingParameter([{ field: "start", order: "ASCENDING" }])}`;

/** Most looks at the camera before it counts as never stopping. */
const SETTLE_LIMIT_LOOKS = 100;

/** Presses and lifts the primary button on the sky at a point. */
export async function clickSky(point: { x: number; y: number }): Promise<void> {
  const surface = screen.getByTestId("skyfield-explorer-surface");
  const press = { button: 0, clientX: point.x, clientY: point.y, pointerId: 1 };

  fireEvent.pointerDown(surface, press);
  fireEvent.pointerUp(surface, press);
  await act(async () => {});
}

/** The point a click lands on the drawn mark a focus names. */
export function findPoint(focus: string): { x: number; y: number } {
  const item = findMark(focus);

  if (item === undefined) {
    throw new Error(`The sky draws no ${focus}`);
  }

  if ("box" in item) {
    const { bottom, left, right, top } = item.box;

    return { x: (left + right) / 2, y: (top + bottom) / 2 };
  }

  if (item.kind === "body" || item.kind === "star") {
    return item.point;
  }

  // A third of the way along the first segment, clear of both ends.
  const [from, to] =
    item.kind === "constellation"
      ? (item.polylines[0] ?? [])
      : [item.start, item.end];

  if (from === undefined || to === undefined) {
    throw new Error(`The sky draws no line for ${focus}`);
  }

  return {
    x: from.x + (to.x - from.x) / 3,
    y: from.y + (to.y - from.y) / 3,
  };
}

/** Whether the sky draws the mark a focus names. */
export function isDrawn(focus: string): boolean {
  return findMark(focus) !== undefined;
}

/** How far, in screen pixels, a drawn point is from the screen's middle. */
export function measureOffCenter(point: { x: number; y: number }): number {
  const center = getSkyfieldDrawing()?.frame.center;

  if (center === undefined) {
    throw new Error("The sky is not drawn");
  }

  return Math.hypot(point.x - center.x, point.y - center.y);
}

/**
 * Searches the Focus menu for a name and presses the one row whose text, its
 * note included, matches.
 */
export async function pickTarget(name: string, row: RegExp): Promise<void> {
  fireEvent.click(
    within(findFocusStrip()).getByRole("button", { name: "Focus" }),
  );

  const dialog = within(await screen.findByRole("dialog"));

  fireEvent.change(dialog.getByRole("combobox", { name: "Search Focus" }), {
    target: { value: name },
  });

  const rows = await dialog.findAllByRole("treeitem");
  const matches = rows.filter((item) => row.test(item.textContent));
  const [match] = matches;

  if (match === undefined || matches.length > 1) {
    throw new Error(`${String(matches.length)} rows match ${String(row)}`);
  }

  fireEvent.click(match);
  await waitFor(() => {
    if (screen.queryByRole("dialog") !== null) {
      throw new Error("The menu is still open");
    }
  });
}

/** The link's focus, and the name and tooltip on the strip's button. */
export function readFocus(): { button: string; focus: unknown; title: string } {
  // The opener, then the button naming the target.
  const [, button] = within(findFocusStrip()).getAllByRole("button");

  return {
    button: button?.textContent ?? "",
    focus: readLinkSearch()["skyfield.focus"],
    title: button?.getAttribute("title") ?? "",
  };
}

/**
 * Renders the route over the mocked sky, measuring text as jsdom does not.
 */
export async function renderSky(link: string): Promise<void> {
  installPageClock();
  // jsdom has no such method, so `restoreSky` takes it away again.
  Object.defineProperty(Element.prototype, "setPointerCapture", {
    configurable: true,
    value: () => {},
  });
  installRecordingContext();

  await renderCalendarRoute(link, {
    api: {
      attributes: SKY_ATTRIBUTES,
      events: SKY_EVENTS,
      skyfield: drawTargetSky,
    },
  });
  // The bodies arrive once the events have been scanned.
  await waitFor(() => {
    if (!isDrawn("body:mars")) {
      throw new Error("The sky draws no bodies yet");
    }
  });
}

/** Takes back the layout stubs and empties the sky's stores, which outlive a page. */
export function restoreSky(): void {
  Reflect.deleteProperty(Element.prototype, "setPointerCapture");
  vi.restoreAllMocks();
  setSkyfieldPlaybackRange(0, 0);
  publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
  publishSkyfieldDetails(EMPTY_SKYFIELD_DETAILS);
  publishSkyfieldEvents([]);
}

/** Runs the sky's animation frames until the camera stops, and gives its pose. */
export async function settleCamera(): Promise<SkyfieldCameraPose> {
  let last = "";

  for (let look = 0; look < SETTLE_LIMIT_LOOKS; look += 1) {
    await runPageClock(100);

    const pose = getSkyfieldCameraPose();
    const next = JSON.stringify(pose);

    if (pose !== undefined && next === last) {
      return pose;
    }
    last = next;
  }

  throw new Error("The camera is still moving");
}

/** The Focus strip. */
function findFocusStrip(): HTMLElement {
  return screen.getByRole("group", { name: "Focus" });
}

/** The drawn thing a focus names, as the pointer reads it. */
function findMark(focus: string): SkyfieldHitItem | undefined {
  const projection = getSkyfieldProjection();

  if (projection === undefined) {
    return undefined;
  }

  return readHitIndex({
    constellations: getSkyfieldDetails().constellations,
    lines: true,
    view: projection.view,
    wheelShapes: projection.wheelShapes,
  }).items.find((item) => {
    const target = readSkyfieldHitTarget(item);

    return target !== undefined && formatSkyfieldTarget(target) === focus;
  });
}
