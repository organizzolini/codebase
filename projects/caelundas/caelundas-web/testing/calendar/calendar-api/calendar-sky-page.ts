import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { vi } from "vitest";

import { setSkyfieldPlaybackRange } from "../../../src/components/calendar-frame/components/skyfield-backdrop/components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  getSkyfieldCameraPose,
  publishSkyfieldAlmanac,
  publishSkyfieldDetails,
  publishSkyfieldEvents,
} from "../../../src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";
import { readLinkSearch, renderCalendarRoute } from "../../render-route";

import { drawTargetSky, SKY_EVENTS, SKY_TAGS } from "./calendar-sky";

import type { SkyfieldCameraPose } from "../../../src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";

/** The skyfield link on the events' day. */
export const SKY_LINK = `/?layout=skyfield&layout.date=2026-03-04&layout.end=2026-03-10&sort=${encodeURIComponent('[{"field":"start","order":"ASCENDING"}]')}`;

/** Screen pixels around a label's anchor that the stubbed box covers. */
const LABEL_HALF_WIDTH = 5;

/** Presses and lifts the primary button on the sky at a point. */
export async function clickSky(point: { x: number; y: number }): Promise<void> {
  const surface = screen.getByTestId("skyfield-explorer-surface");
  const press = { button: 0, clientX: point.x, clientY: point.y, pointerId: 1 };

  fireEvent.pointerDown(surface, press);
  fireEvent.pointerUp(surface, press);
  await act(async () => {});
}

/** The point a click on a drawn mark lands on, the plane being the screen. */
export function findPoint(selector: string): { x: number; y: number } {
  const node = document.querySelector<SVGElement>(selector);

  if (node === null) {
    throw new Error(`The sky draws no ${selector}`);
  }

  const points = node.getAttribute("points");

  if (points !== null) {
    // A third of the way along the first segment, clear of both ends.
    const [fromX = 0, fromY = 0, toX = 0, toY = 0] = points
      .split(/[ ,]+/u)
      .map(Number);

    return { x: fromX + (toX - fromX) / 3, y: fromY + (toY - fromY) / 3 };
  }

  return {
    x: Number(
      node.dataset["liveX"] ?? node.dataset["x"] ?? node.getAttribute("cx"),
    ),
    y: Number(
      node.dataset["liveY"] ?? node.dataset["y"] ?? node.getAttribute("cy"),
    ),
  };
}

/** How far, in screen pixels, the camera draws a point of the sky's plane from the screen's middle. */
export function measureOffCenter(point: { x: number; y: number }): number {
  const read = (selector: string): number[] =>
    Array.from(
      (
        document.querySelector(selector)?.getAttribute("transform") ?? ""
      ).matchAll(/-?\d+(?:\.\d+)?/gu),
      Number,
    );
  const [left = 0, top = 0, zoom = 0] = read("[data-skyfield-camera]");
  const radians = ((read("[data-skyfield-spin]")[0] ?? 0) * Math.PI) / 180;
  const [width = 0, height = 0] = (
    document
      .querySelector("[data-skyfield-camera]")
      ?.closest("svg")
      ?.getAttribute("viewBox") ?? ""
  )
    .split(" ")
    .slice(2)
    .map(Number);

  return Math.hypot(
    left +
      zoom * (point.x * Math.cos(radians) - point.y * Math.sin(radians)) -
      width / 2,
    top +
      zoom * (point.x * Math.sin(radians) + point.y * Math.cos(radians)) -
      height / 2,
  );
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
 * Renders the route over the mocked sky, its plane one to one
 * with the screen and each label boxed, as jsdom lays out neither.
 */
export async function renderSky(link: string): Promise<void> {
  const identity = {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 0,
    f: 0,
    inverse: () => identity,
  };

  // jsdom has neither method, so `restoreSky` takes them away again.
  Object.defineProperty(SVGElement.prototype, "getScreenCTM", {
    configurable: true,
    value: () => identity,
  });
  Object.defineProperty(Element.prototype, "setPointerCapture", {
    configurable: true,
    value: () => {},
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      return this instanceof SVGElement &&
        this.matches(
          "[data-sign], [data-wheel], [data-wheel-season], [data-solar-apsis]",
        )
        ? new DOMRect(
            Number(this.dataset["x"]) - LABEL_HALF_WIDTH,
            Number(this.dataset["y"]) - LABEL_HALF_WIDTH,
            2 * LABEL_HALF_WIDTH,
            2 * LABEL_HALF_WIDTH,
          )
        : new DOMRect();
    },
  );

  await renderCalendarRoute(link, {
    api: { events: SKY_EVENTS, skyfield: drawTargetSky, tags: SKY_TAGS },
  });
  // The bodies arrive once the events have been scanned.
  await waitFor(() => {
    if (document.querySelector('[data-body="mars"]') === null) {
      throw new Error("The sky draws no bodies yet");
    }
  });
}

/** Takes back the layout stubs and empties the sky's stores, which outlive a page. */
export function restoreSky(): void {
  Reflect.deleteProperty(SVGElement.prototype, "getScreenCTM");
  Reflect.deleteProperty(Element.prototype, "setPointerCapture");
  vi.restoreAllMocks();
  setSkyfieldPlaybackRange(0, 0);
  publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
  publishSkyfieldDetails(EMPTY_SKYFIELD_DETAILS);
  publishSkyfieldEvents([]);
}

/** Waits for the camera to stop, and gives the pose it stopped at. */
export async function settleCamera(): Promise<SkyfieldCameraPose> {
  let last = "";

  // Not testing-library's, which also looks again at every change the loop draws.
  return vi.waitFor(
    () => {
      const pose = getSkyfieldCameraPose();
      const next = JSON.stringify(pose);
      const settled = next === last;

      last = next;

      if (pose === undefined || !settled) {
        throw new Error("The camera is still moving");
      }

      return pose;
    },
    { interval: 100, timeout: 10_000 },
  );
}

/** The Focus strip. */
function findFocusStrip(): HTMLElement {
  return screen.getByRole("group", { name: "Focus" });
}
