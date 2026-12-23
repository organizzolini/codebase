import { act, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldStyle,
} from "../../../../../../../testing/browser/skyfield-scene";
import { setReducedMotion } from "../../../../../../../testing/browser/viewport";
import { getSkyfieldProjection } from "../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import { SkyfieldCanvas } from "./skyfield-canvas";

import type { RecordingContext } from "../../../../../../../testing/browser/recording-context";
import type { SkyfieldCanvasProperties } from "./skyfield-canvas";

const segmentScene = createSkyfieldScene({
  constellationSegments: [
    {
      designation: "Ari",
      points: [
        [0, 0],
        [6, 0],
      ],
    },
  ],
  stars: [createSkyfieldStar(), createSkyfieldStar({ rightAscensionHours: 6 })],
});

const properties: SkyfieldCanvasProperties = {
  drift: true,
  frame: createSkyfieldFrame(),
  scene: createSkyfieldScene(),
  style: createSkyfieldStyle(),
};

/** Mounts the canvas, answering its canvas and a way to change its props. */
function mount(overrides: Partial<SkyfieldCanvasProperties> = {}): {
  canvas: HTMLCanvasElement;
  update: (next: Partial<SkyfieldCanvasProperties>) => void;
} {
  let current = { ...properties, ...overrides };
  const view = render(createElement(SkyfieldCanvas, current));
  const canvas = view.container.querySelector("canvas");

  if (canvas === null) {
    throw new Error("No canvas was mounted");
  }

  return {
    canvas,
    update: (next) => {
      current = { ...current, ...next };
      view.rerender(createElement(SkyfieldCanvas, current));
    },
  };
}

/** Hides or shows the tab. */
function setHidden(hidden: boolean): void {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(
    hidden ? "hidden" : "visible",
  );
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

describe(SkyfieldCanvas, () => {
  let recording: RecordingContext;

  beforeEach(() => {
    recording = installRecordingContext();
  });

  it("leaves a pointer nothing to read while the disc drifts", () => {
    const { update } = mount({ drift: false });

    expect(getSkyfieldProjection()).toBeDefined();

    update({ drift: true });

    expect(getSkyfieldProjection()).toBeUndefined();
  });

  it("applies its class name", () => {
    render(
      <SkyfieldCanvas
        {...properties}
        className="skyfield-canvas"
      />,
    );

    expect(screen.getByTestId("skyfield-canvas").className).toBe(
      "skyfield-canvas",
    );
  });

  it("draws two stars over their one segment", () => {
    mount({ drift: false, scene: segmentScene });

    const names = recording.calls.map((call) => call.name);
    const [first, second] = recording.named("arc");

    expect(names.indexOf("lineTo")).toBeLessThan(names.indexOf("arc"));
    expect(first?.args.slice(0, 2)).toStrictEqual([400, 200]);
    expect(second?.args[0]).toBeCloseTo(500);
    expect(recording.named("lineTo")[0]?.args[0]).toBeCloseTo(500);
    expect(recording.named("clip")).toHaveLength(0);
  });

  it("draws ground, labels, figures, stars, chords, eclipses, then bodies", () => {
    const quarter = [
      [0, 0],
      [6, 0],
    ];
    const scene = createSkyfieldScene(
      {
        constellationSegments: [{ designation: "Ari", points: quarter }],
        ecliptic: quarter,
        seasonLabels: [
          {
            color: "#0000aa",
            isActive: true,
            name: "spring",
            point: [3, 0],
            slug: "spring",
          },
        ],
        stars: [createSkyfieldStar({ color: "#0000bb" })],
      },
      {
        almanac: {
          aspects: [
            {
              bodyASlug: "sun",
              bodyBSlug: "moon",
              bodySlugs: ["sun", "moon"],
              color: "#0000cc",
              eventId: "1",
              glyph: "□",
              group: "major",
              name: "square",
              slug: "square",
            },
          ],
          bodies: [],
          bodyEvents: new Map(),
          eclipses: [
            {
              color: "#0000dd",
              eventId: "2",
              glyph: "🌑",
              kind: "solar",
              name: "Eclipse",
            },
          ],
          signs: [],
          wheel: [],
        },
        bodies: [
          {
            color: "#0000ee",
            name: "Sun",
            point: [0, 0],
            radius: 5,
            slug: "sun",
          },
          {
            color: "#0000ff",
            name: "Moon",
            point: [6, 0],
            radius: 5,
            slug: "moon",
          },
        ],
        // A glyph badge has the disc that sets it apart from its chord.
        symbols: "glyphs",
      },
    );

    mount({ drift: false, scene });

    // The color of each stroke and fill, a repeat of the one before dropped.
    const colors = recording.calls.flatMap(({ name, state }) => {
      if (name === "stroke") {
        return [state["strokeStyle"]];
      }

      return name === "fill" || name === "fillText" ? [state["fillStyle"]] : [];
    });
    const order = colors.filter((color, index) => color !== colors[index - 1]);

    expect(order).toStrictEqual([
      "#000002", // the ecliptic
      "#0000aa", // the season's name
      "#000003", // the figure
      "#0000bb", // the star
      "#0000cc", // the aspect's chord
      "#04060f", // its badge's disc
      "#0000cc", // and words
      "#0000dd", // the eclipse
      "#0000ee", // the Sun
      "#04060f", // its halo
      "#0000ee", // its name
      "#0000ff", // the Moon
      "#04060f",
      "#0000ff",
    ]);
  });

  it("draws whole the stars whose centres lie between the rings", () => {
    // Hour 0 on the equator is 100 pixels from the pole.
    mount({
      drift: false,
      frame: createSkyfieldFrame({
        starRing: { inner: 0, outer: 100.5 },
        zoom: 0.5,
      }),
      scene: segmentScene,
      style: createSkyfieldStyle({ tuning: true }),
    });

    expect(recording.named("clip")).toHaveLength(0);
    expect(recording.named("arc")).toHaveLength(2);
    expect(recording.named("stroke")[0]?.state).toMatchObject({
      lineWidth: 0.5,
    });
  });

  it("leaves out what lies beyond a ring", () => {
    mount({
      drift: false,
      frame: createSkyfieldFrame({ starRing: { inner: 0, outer: 99 } }),
      scene: segmentScene,
      style: createSkyfieldStyle({ tuning: true }),
    });

    expect(recording.named("arc")).toHaveLength(0);
    expect(recording.named("lineTo")).toHaveLength(0);
  });

  it("draws a drifting sky as a disc about the pole and turns it", () => {
    const { canvas } = mount();

    // The pole at (400, 300) is 500 pixels from the farthest corner.
    expect([canvas.width, canvas.height]).toStrictEqual([1000, 1000]);
    expect([canvas.style.left, canvas.style.top]).toStrictEqual([
      "-100px",
      "-200px",
    ]);
    expect(canvas.style.animation).toContain(
      "100s linear infinite skyfield-drift",
    );
    expect(canvas.style.animationPlayState).toBe("running");
  });

  it("draws a steady sky at the window's size, without turning", () => {
    const { canvas } = mount({ drift: false });

    expect([canvas.width, canvas.height]).toStrictEqual([800, 600]);
    expect(canvas.style.animation).toBe("");
  });

  it("repaints only when something drawn changes", () => {
    const { update } = mount();

    update({});

    expect(recording.named("clearRect")).toHaveLength(1);

    update({ style: createSkyfieldStyle({ lines: false }) });

    expect(recording.named("clearRect")).toHaveLength(2);
  });

  it("redraws on a resize and keeps the turn's phase", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(0);
    const { canvas, update } = mount();
    const { animation } = canvas.style;

    now.mockReturnValue(25_000);
    update({
      frame: createSkyfieldFrame({ viewport: { height: 600, width: 1000 } }),
    });

    expect(recording.named("clearRect")).toHaveLength(2);
    expect(canvas.style.animation).toBe(animation);

    // A new period a quarter turn in starts a quarter of the way along.
    update({
      scene: createSkyfieldScene({ siderealPeriodSeconds: 200 }),
    });

    expect(canvas.style.animation).toContain("200s linear -50s");
  });

  it("starts the turn afresh for a sky drawn at another angle", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(0);
    const { canvas, update } = mount();

    const turned = createSkyfieldFrame({ rotationDegrees: -90 });

    now.mockReturnValue(25_000);
    update({ frame: turned });
    update({
      frame: turned,
      scene: createSkyfieldScene({ siderealPeriodSeconds: 200 }),
    });

    // The new drawing already holds the quarter turn made, so none is owed.
    expect(canvas.style.animation).toContain("200s linear infinite");
  });

  it("keeps the star rings when the drifting disc outgrows the window", () => {
    const style = createSkyfieldStyle({ tuning: true });
    const scene = createSkyfieldScene({
      stars: [
        createSkyfieldStar(),
        createSkyfieldStar({ declinationDegrees: -30 }),
      ],
    });
    const recording = installRecordingContext();

    mount({
      frame: createSkyfieldFrame({ starRing: { inner: 0, outer: 120 } }),
      scene,
      style,
    });

    expect(recording.named("arc")).toHaveLength(1);
  });

  it("neither paints nor turns in a hidden tab", () => {
    const { canvas, update } = mount();

    setHidden(true);
    update({ style: createSkyfieldStyle({ lines: false }) });

    expect(recording.named("clearRect")).toHaveLength(1);
    expect(canvas.style.animationPlayState).toBe("paused");

    setHidden(false);

    expect(recording.named("clearRect")).toHaveLength(2);
    expect(canvas.style.animationPlayState).toBe("running");
  });

  it("holds the sky still for reduced motion", () => {
    setReducedMotion(true);

    const { canvas } = mount();

    expect(canvas.style.animation).toBe("");
  });
});
