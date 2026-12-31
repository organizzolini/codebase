import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldOptions,
  createSkyfieldScene,
  createSkyfieldView,
} from "../../../../../../../../../testing/browser/skyfield-scene";
import { useSkyfieldWheel } from "../../../../../skyfield-canvas/hooks/use-skyfield-wheel/use-skyfield-wheel";

import { useSkyfieldHitIndex } from "./use-skyfield-hit-index";

import type {
  SkyfieldLabelBox,
  SkyfieldShape,
} from "../../../../../skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../../../../../skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";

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

/** What the wheel draws for a view, signs first. */
function drawWheel(drawn: SkyfieldView): readonly SkyfieldShape[] {
  return renderHook(() =>
    useSkyfieldWheel({ options, symbols: "emojis", view: drawn }),
  ).result.current.wheelShapes;
}

/** Whether a shape is a zodiac sign's glyph. */
function isSign(shape: SkyfieldShape): boolean {
  return shape.kind === "mark" && shape.key?.startsWith("sign:") === true;
}

/** The boxes the hit index measures for a wheel's marks. */
function measureLabels(
  wheelShapes: readonly SkyfieldShape[],
): SkyfieldLabelBox[] {
  const { readHitIndex } = renderHook(() => useSkyfieldHitIndex()).result
    .current;

  return readHitIndex({
    constellations: [],
    lines: false,
    view: createSkyfieldView(),
    wheelShapes,
  }).items.filter((item): item is SkyfieldLabelBox => "box" in item);
}

/** The whole wheel inside the signs, bottom first. */
function shapeWheel(drawn: SkyfieldView): SkyfieldShape[] {
  return drawWheel(drawn).filter((shape) => !isSign(shape));
}

describe(useSkyfieldHitIndex, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldHitIndex());

    expect(result.current).toStrictEqual({
      readHit: expect.any(Function) as unknown,
      readHitIndex: expect.any(Function) as unknown,
    });
  });

  it("leaves out a planet beyond a Mercator map's cut-off", () => {
    const { result } = renderHook(() => useSkyfieldHitIndex());
    const body = { color: "#ffffff", radius: 7 };
    const { items } = result.current.readHitIndex({
      constellations: [],
      lines: false,
      view: createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            bodies: [
              { ...body, name: "Mars", point: [6, 20], slug: "mars" },
              { ...body, name: "Venus", point: [6, 89.5], slug: "venus" },
            ],
          },
        ),
        createSkyfieldFrame({ projection: "mercator" }),
      ),
      wheelShapes: [],
    });

    expect(items).toMatchObject([{ kind: "body", slug: "mars" }]);
  });

  it("leaves out a body off a half-sky map", () => {
    const { result } = renderHook(() => useSkyfieldHitIndex());
    const body = { color: "#ffffff", radius: 7 };
    const { items } = result.current.readHitIndex({
      constellations: [],
      lines: false,
      view: createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            bodies: [
              { ...body, name: "Mars", point: [6, 20], slug: "mars" },
              { ...body, name: "Venus", point: [6, -20], slug: "venus" },
            ],
          },
        ),
        createSkyfieldFrame({ projection: "orthographic" }),
      ),
      wheelShapes: [],
    });

    expect(items).toHaveLength(1);
    expect(JSON.stringify(items)).toContain("mars");
  });

  it("keeps one index a frame, and gives a new frame a new one", () => {
    const { rerender, result } = renderHook(() => useSkyfieldHitIndex());
    const view = {
      constellations: [],
      lines: true,
      view: createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            bodies: [
              {
                color: "#ffffff",
                name: "Mars",
                point: [6, 0],
                radius: 7,
                slug: "mars",
              },
            ],
          },
        ),
      ),
      wheelShapes: [],
    };
    const { readHitIndex } = result.current;
    const first = readHitIndex(view);

    expect(first.items).toHaveLength(1);
    expect(readHitIndex({ ...view })).toBe(first);

    rerender();

    expect(result.current.readHitIndex).toBe(readHitIndex);

    const turned = readHitIndex({
      ...view,
      view: createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            bodies: [
              {
                color: "#ffffff",
                name: "Mars",
                point: [6, 0],
                radius: 7,
                slug: "mars",
              },
            ],
          },
        ),
        createSkyfieldFrame({ rotationDegrees: 90 }),
      ),
    });

    expect(turned).not.toBe(first);
    expect(turned.items[0]).toMatchObject({ point: { x: 400, y: 400 } });
  });

  it.each([
    ["the labels", { wheelShapes: [] }],
    ["the lines", { lines: false }],
    ["the constellations", { constellations: [] }],
  ])("builds again once %s change", (_name, changed) => {
    const { result } = renderHook(() => useSkyfieldHitIndex());
    const view = {
      constellations: [],
      lines: true,
      view: createSkyfieldView(),
      wheelShapes: [],
    };
    const first = result.current.readHitIndex(view);

    expect(result.current.readHitIndex({ ...view, ...changed })).not.toBe(
      first,
    );
  });

  it("reads the labels to measure only when it builds", () => {
    const { result } = renderHook(() => useSkyfieldHitIndex());
    const wheelShapes: never[] = [];
    // Measuring is the only thing that walks the shapes.
    const walk = vi.spyOn(wheelShapes, Symbol.iterator);
    const view = {
      constellations: [],
      lines: true,
      view: createSkyfieldView(),
      wheelShapes,
    };

    expect(walk).not.toHaveBeenCalled();

    result.current.readHitIndex(view);
    result.current.readHitIndex(view);

    expect(walk).toHaveBeenCalledTimes(1);
  });

  describe(measureLabels, () => {
    it("boxes each label about its words", () => {
      installRecordingContext();

      const boxes = measureLabels([...drawWheel(view)]);
      const season = boxes.find(({ key }) => key === "season:spring");

      expect(boxes.map(({ key }) => key)).toHaveLength(4);
      // Six letters at the stub's 6 pixels each, centered on the point.
      expect(season?.box.left).toBeCloseTo(400 - 18);
      expect(season?.box.right).toBeCloseTo(400 + 18);
    });

    it("takes a diamond into an apsis's box", () => {
      installRecordingContext();

      const apsis = measureLabels(shapeWheel(view)).find(
        ({ key }) => key === "apsis:perihelion",
      );

      expect(apsis?.box.left).toBeCloseTo(500 - 4);
    });
  });
});
