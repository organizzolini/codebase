import { render, renderHook, screen } from "@testing-library/react";
import { createElement } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { installRecordingContext } from "../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldOptions,
  createSkyfieldScene,
  createSkyfieldStar,
} from "../../../../../testing/browser/skyfield-scene";
import { useSkyfieldStore } from "../../hooks/use-skyfield-store/use-skyfield-store";

import { SkyfieldCanvas } from "./skyfield-canvas";

import type { RecordingContext } from "../../../../../testing/browser/recording-context";
import type { SkyfieldCanvasProperties } from "./skyfield-canvas";

const { getSkyfieldProjection } = renderHook(() => useSkyfieldStore()).result
  .current;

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
  frame: createSkyfieldFrame(),
  options: createSkyfieldOptions(),
  scene: createSkyfieldScene(),
};

/** Mounts the canvas, answering its canvas and a way to change its props. */
function mount(overrides: Partial<SkyfieldCanvasProperties> = {}): {
  canvas: HTMLCanvasElement;
  unmount: () => void;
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
    unmount: view.unmount,
    update: (next) => {
      current = { ...current, ...next };
      view.rerender(createElement(SkyfieldCanvas, current));
    },
  };
}

describe(SkyfieldCanvas, () => {
  let recording: RecordingContext;

  beforeEach(() => {
    recording = installRecordingContext();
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
    mount({ scene: segmentScene });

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

    mount({ scene });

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
      frame: createSkyfieldFrame({
        tuning: { backdrop: createSkyfieldFrame(), inner: 0, outer: 100.5 },
        zoom: 0.5,
      }),
      scene: segmentScene,
    });

    expect(recording.named("clip")).toHaveLength(0);
    // Two stars, then the view's own two rings and pole.
    expect(recording.named("arc")).toHaveLength(2 + 3);
    expect(recording.named("stroke")[0]?.state).toMatchObject({
      lineWidth: 0.5,
    });
  });

  it("leaves out what lies beyond a ring", () => {
    mount({
      frame: createSkyfieldFrame({
        tuning: { backdrop: createSkyfieldFrame(), inner: 0, outer: 99 },
      }),
      scene: segmentScene,
    });

    // The view's own two rings and pole alone.
    expect(recording.named("arc")).toHaveLength(3);
    expect(recording.named("lineTo")).toHaveLength(0);
  });

  it("gives a pointer the projection it reads until it is gone", () => {
    const { canvas, unmount } = mount();

    expect(getSkyfieldProjection()?.canvas).toBe(canvas);

    unmount();

    expect(getSkyfieldProjection()).toBeUndefined();
  });

  it("repaints only when something drawn changes", () => {
    const { update } = mount();

    update({});

    expect(recording.named("clearRect")).toHaveLength(1);

    update({ options: createSkyfieldOptions({ lines: false }) });

    expect(recording.named("clearRect")).toHaveLength(2);
  });
});
