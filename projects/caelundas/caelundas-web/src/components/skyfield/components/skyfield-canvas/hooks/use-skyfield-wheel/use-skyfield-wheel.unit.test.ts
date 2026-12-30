import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { installRecordingContext } from "../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldOptions,
  createSkyfieldScene,
  createSkyfieldView,
  paintShapes,
} from "../../../../../../../testing/browser/skyfield-scene";
import { URL_BY_FILE } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.constants";

import { useSkyfieldWheel } from "./use-skyfield-wheel";

import type {
  SkyfieldMark,
  SkyfieldShape,
} from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";
import type { UseSkyfieldWheelProperties } from "./use-skyfield-wheel.types";

const scene = createSkyfieldScene({
  seasonLabels: [
    {
      color: "#00000a",
      isActive: true,
      name: "Spring",
      point: [0, 0],
      slug: "spring",
    },
  ],
  signLabels: [{ point: [0, 0], sign: "aries" }],
  solarApsides: [
    { color: "#00000b", name: "Perihelion", point: [6, 0], slug: "perihelion" },
  ],
  wheelDivisions: [
    {
      color: "#00000c",
      kind: "quarter",
      labelPoint: [12, 0],
      name: "Equinox",
      points: [],
      slug: "vernal-equinox",
    },
  ],
});

const options = createSkyfieldOptions({
  eclipticColor: "#00000d",
  eclipticOpacity: 0.3,
});

const view = createSkyfieldView(scene);

/** What the wheel draws for a view. */
function drawWheel(
  drawn: SkyfieldView,
  {
    options: look = options,
    symbols = "emojis",
  }: Partial<Omit<UseSkyfieldWheelProperties, "view">> = {},
): readonly SkyfieldShape[] {
  return renderHook(() =>
    useSkyfieldWheel({ options: look, symbols, view: drawn }),
  ).result.current.wheelShapes;
}

/** Whether a shape is a zodiac sign's glyph. */
function isSign(shape: SkyfieldShape): boolean {
  return shape.kind === "mark" && shape.key?.startsWith("sign:") === true;
}

/** The sign glyphs alone. */
function shapeSignLabels(
  drawn: SkyfieldView,
  look: UseSkyfieldWheelProperties["options"],
  symbols: UseSkyfieldWheelProperties["symbols"],
): SkyfieldMark[] {
  return drawWheel(drawn, { options: look, symbols }).filter(
    (shape): shape is SkyfieldMark => isSign(shape),
  );
}

/** The whole wheel inside the signs, bottom first. */
function shapeWheel(drawn: SkyfieldView): SkyfieldShape[] {
  return drawWheel(drawn).filter((shape) => !isSign(shape));
}

describe(useSkyfieldWheel, () => {
  it("returns its result", () => {
    installRecordingContext();

    const view = createSkyfieldView(
      createSkyfieldScene({
        signLabels: [{ point: [0, 0], sign: "aries" }],
      }),
    );
    const options = createSkyfieldOptions();
    const { rerender, result } = renderHook(() =>
      useSkyfieldWheel({ options, symbols: "emojis", view }),
    );
    const first = result.current;

    rerender();

    expect(result.current).toStrictEqual({ wheelShapes: first.wheelShapes });
    expect(result.current.wheelShapes).toBe(first.wheelShapes);
    expect(first.wheelShapes).toMatchObject([{ key: "sign:aries" }]);
  });

  describe("shapeSignLabels", () => {
    it("puts an emoji at the sign's point", () => {
      const [sign] = shapeSignLabels(view, options, "emojis");

      expect(sign).toMatchObject({
        alpha: 0.3 * 3,
        key: "sign:aries",
        point: { x: 400, y: 200 },
        texts: [{ color: "#00000d", size: 13, y: 5 }],
      });
      expect(paintShapes(sign ? [sign] : []).named("fillText")).toHaveLength(1);
    });

    it("uses a tinted icon in glyph mode", () => {
      const [sign] = shapeSignLabels(
        view,
        { ...options, eclipticOpacity: 0 },
        "glyphs",
      );

      expect(sign).toMatchObject({
        alpha: 0.72,
        icons: [{ size: 15, x: -7.5, y: -7.5 }],
        texts: [],
      });
    });
  });

  describe("sign portion labels", () => {
    const portionView = createSkyfieldView(
      createSkyfieldScene({
        signPortionLabels: [
          { point: [0, 0], portion: "first_decan" },
          { point: [0, 0], portion: "second_half" },
          { point: [0, 0], portion: "third_half" },
        ],
      }),
    );

    it("draws each portion's own icon, which nothing can click", () => {
      const marks = drawWheel(portionView, { symbols: "glyphs" });

      expect(marks).toMatchObject([
        {
          icons: [{ url: URL_BY_FILE["first-decan-icon.svg"] }],
          key: undefined,
          point: { x: 400, y: 200 },
          texts: [],
        },
        { icons: [{ url: URL_BY_FILE["second-half-icon.svg"] }] },
      ]);
    });

    it("draws each portion's emoji under the emojis setting", () => {
      expect(drawWheel(portionView)).toMatchObject([
        { icons: [], texts: [{ text: "1\uFE0F\u20E3" }] },
        { icons: [], texts: [{ text: "⛰→" }] },
      ]);
    });
  });

  describe("shapeTicksArcAndSpokes", () => {
    it("names each division, season and apsis", () => {
      const marks = shapeWheel(view).filter((shape) => shape.kind === "mark");

      expect(marks).toMatchObject([
        { alpha: 0.82, key: "division:vernal-equinox" },
        { alpha: 0.9, key: "season:spring", texts: [{ text: "SPRING" }] },
        { alpha: 0.85, key: "apsis:perihelion", reach: 4 },
      ]);
      expect(paintShapes(marks).named("fillText")).toHaveLength(3);
    });

    it("strokes each spoke under its own name, then the rest of the wheel", () => {
      const points = [
        [0, 0],
        [6, 0],
      ];
      const division = { labelPoint: [0, 0], name: "n", points };

      const view = createSkyfieldView(
        createSkyfieldScene({
          activeSeasonArc: { color: "#0000aa", points },
          hexadecans: [points],
          seasonLabels: [
            {
              color: "#0000dd",
              isActive: true,
              name: "spring",
              point: [0, 0],
              slug: "spring",
            },
          ],
          signSubdivisions: [points],
          wheelDivisions: [
            { ...division, color: "#0000bb", kind: "quarter", slug: "a" },
            { ...division, color: "#0000cc", kind: "cross-quarter", slug: "b" },
          ],
        }),
      );
      const recording = paintShapes(shapeWheel(view));
      const drawn = recording.calls.filter(
        (call) => call.name === "stroke" || call.name === "fillText",
      );

      expect(drawn.map((call) => call.name)).toStrictEqual([
        "stroke",
        "stroke",
        "stroke",
        "fillText",
        "stroke",
        "fillText",
        "fillText",
        "stroke",
      ]);
      expect(drawn[0]?.state).toMatchObject({
        lineDash: [2, 2],
        lineWidth: 0.7,
      });
      expect(drawn[1]?.state).toMatchObject({
        globalAlpha: 0.45,
        lineWidth: 4,
        strokeStyle: "#0000aa",
      });
      expect(drawn[2]?.state).toMatchObject({ lineDash: [], lineWidth: 1.3 });
      expect(drawn[4]?.state).toMatchObject({
        lineDash: [4, 4],
        lineWidth: 0.95,
      });
      expect(drawn[7]?.state).toMatchObject({
        lineDash: [2, 3],
        strokeStyle: "#fde68a",
      });
    });
  });
});
