import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldView,
} from "../../../../../../../../../testing/browser/skyfield-scene";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { EMPTY_SKYFIELD_DETAILS } from "../../../../../../hooks/use-skyfield/skyfield.constants";
import { useSkyfieldHitIndex } from "../use-skyfield-hit-index/use-skyfield-hit-index";

import { useSkyfieldHover } from "./use-skyfield-hover";

import type { SkyfieldShape } from "../../../../../skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldSceneBody } from "../../../../../skyfield-canvas/skyfield-canvas.types";
import type { UseSkyfieldHoverResult } from "./use-skyfield-hover.types";

const {
  getSkyfieldHighlight,
  publishSkyfieldDetails,
  publishSkyfieldProjection,
} = renderHook(() => useSkyfieldStore()).result.current;

/** Where the canvas starts on the page. */
const LEFT = 10;
const TOP = 20;

/** A sign's name written over Dubhe. */
const LABEL: SkyfieldShape = {
  alpha: 1,
  icons: [],
  key: "sign:leo",
  kind: "mark",
  point: { x: 300, y: 300 },
  scale: 1,
  texts: [
    {
      align: "center",
      color: "#ffffff",
      font: "13px serif",
      size: 13,
      text: "Leo",
      x: 0,
      y: 0,
    },
  ],
};

const SUN = {
  color: "#ffd166",
  declinationDegrees: 0,
  eclipticLongitudeDegrees: 0,
  glyph: "☉\uFE0E",
  name: "Sun",
  radius: 7,
  rightAscensionHours: 0,
  signDegrees: 0,
  signName: "Aries",
  slug: "sun",
};

const DUBHE = createSkyfieldStar({
  hipparcosNumber: 54_061,
  magnitude: 1.8,
  name: "Dubhe",
  rightAscensionHours: 18,
});

/** Points the hook at a place on the canvas. */
function mountHover(cards = true): {
  move: (x: number, y: number) => UseSkyfieldHoverResult["hovered"];
  result: { current: UseSkyfieldHoverResult };
  unmount: () => void;
} {
  const { result, unmount } = renderHook(() => useHover(cards, cards));
  const move = (x: number, y: number): UseSkyfieldHoverResult["hovered"] => {
    act(() => {
      result.current.updateHover(x + LEFT, y + TOP);
    });

    return result.current.hovered;
  };

  return { move, result, unmount };
}

/** The constellations the drawn figures name, Dubhe in the first. */
function publishDetails(bodies = [SUN]): void {
  const constellation = {
    edgeCount: 1,
    isZodiac: false,
    starCount: 0,
    stars: [],
  };

  publishSkyfieldDetails({
    ...EMPTY_SKYFIELD_DETAILS,
    bodies,
    constellations: [
      {
        ...constellation,
        designation: "UMa",
        name: "Ursa Major",
        stars: [DUBHE],
      },
      { ...constellation, designation: "Ori", name: "Orion" },
    ],
  });
}

/** Publishes a sky whose pole is at (400, 300), the equator 100 pixels out. */
function publishSky(wheelShapes: readonly SkyfieldShape[] = []): void {
  const canvas = document.createElement("canvas");

  canvas.getBoundingClientRect = () => new DOMRect(LEFT, TOP, 800, 600);

  const body = (slug: string, hours: number): SkyfieldSceneBody => ({
    color: "#ffffff",
    name: slug,
    point: [hours, 0],
    radius: 7,
    slug,
  });
  const scene = createSkyfieldScene(
    {
      constellationSegments: [
        {
          designation: "UMa",
          points: [
            [15, 0],
            [16, 0],
          ],
        },
        {
          designation: "Ori",
          points: [
            [8, 0],
            [9, 0],
          ],
        },
      ],
      stars: [
        DUBHE,
        createSkyfieldStar({
          hipparcosNumber: 77_777,
          magnitude: 3.1,
          rightAscensionHours: 21,
        }),
      ],
    },
    {
      almanac: {
        aspects: [
          {
            bodyASlug: "sun",
            bodyBSlug: "mars",
            bodySlugs: ["sun", "mars"],
            color: "#000001",
            compoundSlug: "t_square",
            eventId: "event-1",
            glyph: "□",
            group: "major",
            name: "Square",
            slug: "square",
          },
        ],
        bodies: [],
        bodyEvents: new Map(),
        eclipses: [
          {
            color: "#000002",
            eventId: "event-2",
            glyph: "☀",
            kind: "solar",
            name: "Total Solar Eclipse",
          },
        ],
        signs: [],
        wheel: [],
      },
      bodies: [body("sun", 0), body("mars", 6), body("moon", 12)],
    },
  );

  publishSkyfieldProjection({
    canvas,
    view: createSkyfieldView(scene),
    wheelShapes,
  });
}

/** The hover over a hit index of its own, as the layout wires them. */
function useHover(
  constellationCards: boolean,
  starCards: boolean,
): UseSkyfieldHoverResult {
  const { readHit } = useSkyfieldHitIndex();

  return useSkyfieldHover({ constellationCards, readHit, starCards });
}

describe(useSkyfieldHover, () => {
  beforeEach(() => {
    installRecordingContext();
  });

  afterEach(() => {
    publishSkyfieldDetails(EMPTY_SKYFIELD_DETAILS);
    publishSkyfieldProjection();
    vi.restoreAllMocks();
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldHover({
        constellationCards: true,
        readHit: () => undefined,
        starCards: false,
      }),
    );

    expect(result.current).toStrictEqual({
      clearHover: expect.any(Function) as unknown,
      hovered: undefined,
      readTarget: expect.any(Function) as unknown,
      updateHover: expect.any(Function) as unknown,
    });
  });

  it("cards a body, and none for one the details lack", () => {
    publishDetails();
    publishSky();

    const { move } = mountHover();

    expect(move(401, 201)).toMatchObject({
      body: { slug: "sun" },
      x: 411,
      y: 221,
    });
    // Mars is drawn but not listed.
    expect(move(500, 300)).toBeUndefined();
  });

  it("cards an aspect and brightens it, and an eclipse that does not", () => {
    publishDetails();
    publishSky();

    const { move } = mountHover();

    expect(move(450, 251)?.aspect).toStrictEqual({
      actualAngleDegrees: 90,
      aspectGlyph: "□",
      aspectName: "Square",
      aspectSlug: "square",
      bodyASlug: "sun",
      bodyBSlug: "mars",
      compoundSlug: "t_square",
      eventId: "event-1",
    });
    expect(getSkyfieldHighlight()).toBe("aspect:square:sun:mars");

    expect(move(401, 320)?.aspect).toMatchObject({
      aspectSlug: "solar",
      bodyASlug: "sun",
      bodyBSlug: "moon",
      eventId: "event-2",
    });
    expect(getSkyfieldHighlight()).toBeUndefined();
  });

  it("cards a star with its constellation and place on the page", () => {
    publishDetails();
    publishSky();

    const { move } = mountHover();
    const dubhe = move(301, 301)?.star;

    expect(dubhe).toMatchObject({
      constellationName: "Ursa Major",
      hipparcosNumber: 54_061,
      name: "Dubhe",
    });
    expect(dubhe?.screenX).toBeCloseTo(310);
    expect(dubhe?.screenY).toBeCloseTo(320);

    const unnamed = move(329, 229)?.star;

    expect(unnamed?.name).toBeUndefined();
    expect(unnamed?.constellationName).toBeUndefined();
  });

  it("brightens the hovered figure until the hover is cleared", () => {
    publishDetails();
    publishSky();

    const { move, result, unmount } = mountHover();

    expect(move(321, 360)?.constellation?.name).toBe("Ursa Major");
    expect(getSkyfieldHighlight()).toBe("constellation:UMa");
    expect(move(479, 361)?.constellation?.name).toBe("Orion");
    expect(getSkyfieldHighlight()).toBe("constellation:Ori");

    act(() => {
      result.current.clearHover();
    });

    expect(result.current.hovered).toBeUndefined();
    expect(getSkyfieldHighlight()).toBeUndefined();

    move(479, 361);
    unmount();

    expect(getSkyfieldHighlight()).toBeUndefined();
  });

  it("finds a target for a click where its cards are switched off", () => {
    publishDetails();
    publishSky();

    const { move, result } = mountHover(false);

    expect(move(301, 301)).toBeUndefined();
    expect(move(479, 361)).toBeUndefined();
    expect(getSkyfieldHighlight()).toBeUndefined();
    expect(result.current.readTarget(301 + LEFT, 301 + TOP)).toStrictEqual({
      hipparcosNumber: 54_061,
      kind: "star",
    });
    expect(result.current.readTarget(479 + LEFT, 361 + TOP)).toStrictEqual({
      kind: "constellation",
      slug: "orion",
    });
  });

  it("gives a label no card, and does not fall through to the star under it", () => {
    publishDetails();
    publishSky([LABEL]);

    const { move, result } = mountHover();

    expect(move(300, 298)).toBeUndefined();
    expect(result.current.readTarget(300 + LEFT, 298 + TOP)).toStrictEqual({
      kind: "sign",
      slug: "leo",
    });
  });

  it("finds nothing before a sky is drawn", () => {
    publishDetails();

    const { move, result } = mountHover();

    expect(move(401, 201)).toBeUndefined();
    expect(result.current.readTarget(401, 201)).toBeUndefined();
  });
});
