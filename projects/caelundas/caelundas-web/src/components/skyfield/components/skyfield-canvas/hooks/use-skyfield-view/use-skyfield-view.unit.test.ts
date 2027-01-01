import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStar,
} from "../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldView } from "./use-skyfield-view";

import type { SkyfieldScene } from "../../skyfield-canvas.types";
import type { SkyfieldFrame, SkyfieldView } from "./use-skyfield-view.types";

/** A scene as the view hook projects it onto a frame. */
function projectSkyfield(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldView {
  return renderHook(() => useSkyfieldView({ frame, scene })).result.current
    .view;
}

/** A segment along the equator from hour 0 to hour 6. */
const POINTS = [
  [0, 0],
  [6, 0],
];

const body = { color: "#ffffff", radius: 5 };

/** The runs of one curve drawn as the ecliptic. */
function runsOf(
  ecliptic: number[][],
  frame = createSkyfieldFrame(),
): ReturnType<typeof projectSkyfield>["ecliptic"][number] | undefined {
  return projectSkyfield(createSkyfieldScene({ ecliptic }), frame).ecliptic[0];
}

describe(useSkyfieldView, () => {
  it("returns its result", () => {
    const scene = createSkyfieldScene();
    const frame = createSkyfieldFrame();
    const { rerender, result } = renderHook(
      (properties) => useSkyfieldView(properties),
      {
        initialProps: { frame, scene },
      },
    );
    const first = result.current;

    expect(result.current).toStrictEqual({ view: first.view });
    expect(first.view.frame).toBe(frame);

    rerender({ frame, scene: { ...scene, highlight: "x" } });

    expect(result.current.view).toBe(first.view);

    const turned = createSkyfieldFrame({ rotationDegrees: 5 });

    rerender({ frame: turned, scene });

    expect(result.current.view.frame).toBe(turned);
  });

  describe(projectSkyfield, () => {
    it("places each star, NaN for one past the sky", () => {
      const stars = [
        createSkyfieldStar(),
        createSkyfieldStar({ declinationDegrees: -80 }),
      ];
      const view = projectSkyfield(
        createSkyfieldScene({ stars }),
        createSkyfieldFrame(),
      );

      expect(view.stars.rows).toBe(stars);
      expect([...view.stars.points]).toStrictEqual([
        400,
        200,
        Number.NaN,
        Number.NaN,
      ]);
    });

    it("keeps a segment as one run", () => {
      const curve = runsOf(POINTS);

      expect(curve?.runs).toHaveLength(1);
      expect(curve?.runs[0]?.[0]).toStrictEqual({ x: 400, y: 200 });
      expect(curve?.runs[0]?.[1]?.x).toBeCloseTo(500);
      expect(curve?.runs[0]?.[1]?.y).toBeCloseTo(300);
      expect(curve?.visible).toBe(true);
    });

    it("splits a curve that leaves the sky into two runs", () => {
      // -80 degrees lies 170 from the pole, past the sky's 135.
      const curve = runsOf([
        [0, 0],
        [1, 0],
        [2, -80],
        [3, 0],
        [4, 0],
      ]);

      expect(curve?.runs.map((run) => run.length)).toStrictEqual([2, 2]);
    });

    it("splits a curve where a half-sky map stops", () => {
      const curve = runsOf(
        [
          [0, 40],
          [0, 0],
          [0, -10],
          [12, -10],
          [12, 0],
          [12, 20],
          [12, 40],
        ],
        createSkyfieldFrame({ projection: "orthographic" }),
      );

      expect(curve?.runs.map((run) => run.length)).toStrictEqual([2, 3]);
      // The rim is half the scale from the origin.
      expect(curve?.runs[0]?.[1]?.y).toBeCloseTo(250, 9);
      expect(curve?.runs[1]?.[0]?.y).toBeCloseTo(350, 9);
    });

    it.each([
      ["the farthest sky drawn", {}, 100 * Math.tan((3 * Math.PI) / 8)],
      [
        "the same about the south pole",
        { pole: "south" },
        100 * Math.tan((3 * Math.PI) / 8),
      ],
      [
        "no farther on the way in from the backdrop",
        { outerPolarDegrees: 179 },
        100 * Math.tan((3 * Math.PI) / 8),
      ],
      [
        "the rim of a half-sky map",
        { outerPolarDegrees: 90, projection: "orthographic" },
        50,
      ],
      [
        "the rim about the south pole",
        { outerPolarDegrees: 90, pole: "south", projection: "orthographic" },
        50,
      ],
    ] as const)("rings the map at %s", (_case, frame, radius) => {
      const view = projectSkyfield(
        createSkyfieldScene(),
        createSkyfieldFrame(frame),
      );

      expect(view.mapEdge).toStrictEqual({
        halfHeight: expect.closeTo(radius, 9) as number,
        halfWidth: expect.closeTo(radius, 9) as number,
        isRectangle: false,
      });
    });

    it.each([0, 40])(
      "splits a curve at the side edge of a map centered at %d degrees",
      (centerDeclinationDegrees) => {
        const frame = createSkyfieldFrame({
          centerDeclinationDegrees,
          projection: "equirectangular",
        });
        // Right ascension 12h is in the middle, so 0h is at both edges.
        const runs =
          runsOf(
            [
              [22, 10],
              [23, 10],
              [1, 10],
              [2, 10],
            ],
            frame,
          )?.runs ?? [];

        expect(runs.map((run) => run.length)).toStrictEqual([3, 3]);

        for (const run of runs) {
          const places = run.map(({ x }) => x);

          // Two hours to the edge, up to three where the map is turned.
          expect(Math.max(...places) - Math.min(...places)).toBeLessThan(
            (100 * Math.PI) / 8,
          );
        }
      },
    );

    it("keeps a curve whole beside a pole at the top of the map", () => {
      const curve = runsOf(
        [
          [7, 88],
          [17, 88],
        ],
        createSkyfieldFrame({ projection: "equirectangular" }),
      );

      expect(curve?.runs.map((run) => run.length)).toStrictEqual([2]);
    });

    it("bounds a cylindrical map by a rectangle", () => {
      const { mapEdge } = projectSkyfield(
        createSkyfieldScene(),
        createSkyfieldFrame({ projection: "equirectangular" }),
      );

      expect(mapEdge).toStrictEqual({
        halfHeight: expect.closeTo(25 * Math.PI, 9) as number,
        halfWidth: expect.closeTo(50 * Math.PI, 9) as number,
        isRectangle: true,
      });
    });

    it("shows nothing of a lone point or a curve off the canvas", () => {
      const off = createSkyfieldFrame({ origin: { x: 5000, y: 5000 } });

      expect(runsOf([[0, 0]])).toMatchObject({ runs: [], visible: false });
      expect(runsOf(POINTS, off)?.visible).toBe(false);
    });

    describe("the line between two bodies", () => {
      const aspect = {
        bodyASlug: "a",
        bodyBSlug: "b",
        bodySlugs: ["a", "b"],
        color: "#00000a",
        eventId: "1",
        glyph: "□",
        group: "minor",
        name: "Square",
        slug: "square",
      } as const;
      const join = (
        first: number,
        second: number,
        frame = createSkyfieldFrame(),
      ): SkyfieldView["aspects"][number] | undefined =>
        projectSkyfield(
          createSkyfieldScene(
            {},
            {
              almanac: {
                aspects: [aspect],
                bodies: [],
                bodyEvents: new Map(),
                eclipses: [],
                signs: [],
                wheel: [],
              },
              bodies: [
                { ...body, name: "A", point: [first, 0], slug: "a" },
                { ...body, name: "B", point: [second, 0], slug: "b" },
              ],
            },
          ),
          frame,
        ).aspects[0];

      it("measures the shorter way between them", () => {
        expect(join(1, 23)?.separationDegrees).toBeLessThan(180);
        expect(join(0, 12)?.separationDegrees).toBeCloseTo(180);
      });

      it.each(["equirectangular", "hammer"] as const)(
        "is cut at the side edges of a %s map, its badge on the longer part",
        (projection) => {
          // Right ascension 12h in the middle, so 0h is at the edges.
          const frame = createSkyfieldFrame({ projection });
          const whole = join(9, 15, frame);
          const cut = join(23, 3, frame);
          const [first, second] = cut?.runs ?? [];

          expect(whole?.runs).toHaveLength(1);
          expect(whole?.middle.x).toBeCloseTo(400, 6);
          expect(cut?.runs).toHaveLength(2);
          expect(first?.[1].x).toBeLessThan(first?.[0].x ?? 0);
          expect(second?.[0].x).toBeGreaterThan(second?.[1].x ?? 0);
          expect((first?.[1].x ?? 0) + (second?.[0].x ?? 0)).toBeCloseTo(
            800,
            6,
          );
          expect(cut?.middle.x).toBeLessThan(second?.[0].x ?? 0);
          expect(cut?.middle.x).toBeGreaterThan(second?.[1].x ?? 0);
          // The same line the other way has the same badge.
          expect(join(3, 23, frame)?.middle.x).toBeCloseTo(
            cut?.middle.x ?? 0,
            6,
          );
        },
      );

      it("is left out when an end is on the far side of the globe", () => {
        const globe = createSkyfieldFrame({
          aimDegrees: 90,
          projection: "orthographic",
        });

        expect(join(11, 13, globe)?.runs).toHaveLength(1);
        expect(join(12, 1, globe)).toBeUndefined();
      });
    });

    it("leaves out a label whose point is past the sky", () => {
      const view = projectSkyfield(
        createSkyfieldScene({
          signLabels: [
            { point: [0, 0], sign: "aries" },
            { point: [0, -80], sign: "leo" },
          ],
        }),
        createSkyfieldFrame(),
      );

      expect(view.signLabels).toMatchObject([
        { point: { x: 400, y: 200 }, row: { sign: "aries" } },
      ]);
    });
  });
});
