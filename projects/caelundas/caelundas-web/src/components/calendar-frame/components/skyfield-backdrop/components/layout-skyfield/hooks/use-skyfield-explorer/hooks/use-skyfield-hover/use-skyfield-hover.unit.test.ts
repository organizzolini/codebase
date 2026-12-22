import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { publishSkyfieldDetails } from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import { findClickedTarget } from "./skyfield-click.utilities";
import { useSkyfieldHover } from "./use-skyfield-hover";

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

function mountSpinSvg(): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

  svg.innerHTML =
    '<g data-skyfield-spin="">' +
    '<g data-body="sun" data-x="100" data-y="100"></g>' +
    '<g data-layer="aspects">' +
    '<polyline data-aspect="trine" data-aspect-name="Trine" data-aspect-glyph="△\uFE0E" data-angle="120.2" data-body-a="sun" data-body-b="moon" points="500,500 560,500"></polyline>' +
    '<polyline data-aspect="bad" points="600,600 620,600"></polyline>' +
    "</g>" +
    '<g data-layer="eclipses">' +
    '<polyline data-eclipse="solar" data-body-a="sun" data-body-b="moon" points="700,700 760,700"></polyline>' +
    "</g>" +
    '<circle data-star="54061|1.80|11.06|61.70|0.60|Dubhe" cx="200" cy="200" r="2"></circle>' +
    '<circle data-star="99999|bad|1|2|0" cx="250" cy="250" r="2"></circle>' +
    '<circle data-star="77777|3.10|5.00|10.00|0.20" cx="270" cy="270" r="2"></circle>' +
    '<g data-constellation="UMa"><polyline points="300,300 300,300 340,300"></polyline></g>' +
    '<g data-constellation="Orion"><polyline points="400,400 440,400"></polyline><polyline></polyline></g>' +
    "</g>";
  document.body.append(svg);

  const spin = svg.querySelector("[data-skyfield-spin]");

  if (spin !== null) {
    Object.defineProperty(spin, "getScreenCTM", {
      configurable: true,
      value: () => IDENTITY_MATRIX,
    });
    // jsdom lacks SVGGraphicsElement globally; make `instanceof SVGGraphicsElement` true for spin.
    Object.defineProperty(globalThis, "SVGGraphicsElement", {
      configurable: true,
      value: SVGElement,
    });
  }

  return svg;
}

describe(useSkyfieldHover, () => {
  afterEach(() => {
    document.body.innerHTML = "";
    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldHover({ constellationCards: true, starCards: false }),
    );

    expect(result.current).toStrictEqual({
      clearHover: expect.any(Function) as unknown,
      hovered: undefined,
      updateHover: expect.any(Function) as unknown,
    });
  });

  it("hit-tests bodies, stars, and constellations, highlights constellations, and clears hover", () => {
    const svg = mountSpinSvg();

    publishSkyfieldDetails({
      bodies: [
        {
          color: "#ffd166",
          declinationDegrees: -23,
          eclipticLongitudeDegrees: 270,
          glyph: "☉\uFE0E",
          name: "Sun",
          radius: 7,
          rightAscensionHours: 18,
          signDegrees: 0,
          signName: "Capricorn",
          slug: "sun",
        },
      ],
      constellations: [
        {
          brightestMagnitude: 1.8,
          designation: "UMa",
          edgeCount: 1,
          faintestMagnitude: 1.8,
          isZodiac: false,
          name: "Ursa Major",
          starCount: 1,
          stars: [
            {
              colorIndex: 0.6,
              declinationDegrees: 61.7,
              hipparcosNumber: 54_061,
              magnitude: 1.8,
              rightAscensionHours: 11.06,
            },
          ],
        },
        {
          brightestMagnitude: 0.1,
          designation: "Ori",
          edgeCount: 1,
          faintestMagnitude: 2.1,
          isZodiac: false,
          name: "Orion",
          starCount: 1,
          stars: [],
        },
      ],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });

    const { result, unmount } = renderHook(() =>
      useSkyfieldHover({ constellationCards: true, starCards: true }),
    );

    // Body hit
    act(() => {
      result.current.updateHover(101, 101);
    });

    expect(result.current.hovered?.body?.slug).toBe("sun");

    // Aspect polyline hit & highlight
    act(() => {
      result.current.updateHover(530, 502);
    });

    expect(result.current.hovered?.aspect).toStrictEqual({
      actualAngleDegrees: 120.2,
      aspectGlyph: "△\uFE0E",
      aspectName: "Trine",
      aspectSlug: "trine",
      bodyASlug: "sun",
      bodyBSlug: "moon",
      compoundSlug: undefined,
      eventId: undefined,
    });
    expect(
      svg.querySelector<SVGElement>('[data-layer="aspects"] polyline')?.style
        .strokeWidth,
    ).toBe("2.8");

    // Eclipse polyline hit uses fallback angle/glyph/name when omitted
    act(() => {
      result.current.updateHover(730, 700);
    });

    expect(result.current.hovered?.aspect).toStrictEqual({
      actualAngleDegrees: 0,
      aspectGlyph: "",
      aspectName: "solar",
      aspectSlug: "solar",
      bodyASlug: "sun",
      bodyBSlug: "moon",
      compoundSlug: undefined,
      eventId: undefined,
    });

    // Aspect without body slugs returns undefined safely
    act(() => {
      result.current.updateHover(610, 600);
    });

    expect(result.current.hovered).toBeUndefined();
    expect(
      svg.querySelector<SVGElement>('[data-layer="aspects"] polyline')?.style
        .strokeWidth,
    ).toBe("");

    // Star hit
    act(() => {
      result.current.updateHover(201, 201);
    });

    expect(result.current.hovered?.star?.hipparcosNumber).toBe(54_061);
    expect(result.current.hovered?.star?.name).toBe("Dubhe");
    expect(result.current.hovered?.star?.constellationName).toBe("Ursa Major");

    // Star without owning constellation & invalid star magnitude
    act(() => {
      result.current.updateHover(270, 270);
    });

    expect(result.current.hovered?.star?.name).toBeUndefined();
    expect(result.current.hovered?.star?.constellationName).toBeUndefined();

    act(() => {
      result.current.updateHover(250, 250);
    });

    expect(result.current.hovered).toBeUndefined();

    // Constellation polyline hit & highlight, then switch directly to Orion (matched by name)
    act(() => {
      result.current.updateHover(320, 302);
    });

    expect(result.current.hovered?.constellation?.designation).toBe("UMa");
    expect(
      svg.querySelector<SVGElement>('[data-constellation="UMa"]')?.style
        .strokeOpacity,
    ).toBe("0.95");

    act(() => {
      result.current.updateHover(420, 400);
    });

    expect(result.current.hovered?.constellation?.name).toBe("Orion");

    // Clear hover removes highlight
    act(() => {
      result.current.clearHover();
    });

    expect(result.current.hovered).toBeUndefined();
    expect(
      svg.querySelector<SVGElement>('[data-constellation="UMa"]')?.style
        .strokeOpacity,
    ).toBe("");

    // Null CTM returns undefined safely
    const spin = svg.querySelector("[data-skyfield-spin]");

    if (spin !== null) {
      Object.defineProperty(spin, "getScreenCTM", {
        configurable: true,
        value: () => null,
      });
    }

    expect(findClickedTarget(100, 100)).toBeUndefined();

    act(() => {
      result.current.updateHover(100, 100);
    });

    expect(result.current.hovered).toBeUndefined();

    unmount();
  });

  it("skips star and constellation cards when disabled", () => {
    mountSpinSvg();

    const { result } = renderHook(() =>
      useSkyfieldHover({ constellationCards: false, starCards: false }),
    );

    // A click finds them all the same
    expect(findClickedTarget(200, 200)).toStrictEqual({
      hipparcosNumber: 54_061,
      kind: "star",
    });
    expect(findClickedTarget(420, 400)).toStrictEqual({
      kind: "constellation",
      slug: "orion",
    });

    act(() => {
      result.current.updateHover(200, 200);
    });

    expect(result.current.hovered).toBeUndefined();

    act(() => {
      result.current.updateHover(320, 300);
    });

    expect(result.current.hovered).toBeUndefined();
  });

  it("tracks animated body data-live-x/y coordinates and compound aspect attributes", () => {
    publishSkyfieldDetails({
      bodies: [
        {
          color: "#ffd166",
          declinationDegrees: -21,
          eclipticLongitudeDegrees: 249,
          glyph: "☉",
          name: "Sun",
          radius: 7,
          rightAscensionHours: 16.5,
          signDegrees: 9,
          signName: "Sagittarius",
          slug: "sun",
        },
      ],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });

    const svg = mountSpinSvg();
    const spin = svg.querySelector("[data-skyfield-spin]");

    if (spin !== null) {
      const movedBody = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "g",
      );

      movedBody.dataset["body"] = "sun";
      movedBody.dataset["x"] = "100";
      movedBody.dataset["y"] = "100";
      movedBody.dataset["liveX"] = "550";
      movedBody.dataset["liveY"] = "550";
      spin.append(movedBody);

      const aspectsLayer = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "g",
      );

      aspectsLayer.dataset["layer"] = "aspects";

      const aspectLine = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "polyline",
      );

      aspectLine.dataset["aspect"] = "square";
      aspectLine.dataset["aspectName"] = "Square";
      aspectLine.dataset["aspectGlyph"] = "□";
      aspectLine.dataset["bodyA"] = "sun";
      aspectLine.dataset["bodyB"] = "mars";

      const eclipsesLayer = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "g",
      );

      eclipsesLayer.dataset["layer"] = "eclipses";

      const eclipseLine = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "polyline",
      );

      eclipseLine.dataset["eclipse"] = "solar";
      eclipseLine.dataset["eclipseName"] = "Total Solar Eclipse";
      eclipseLine.dataset["eclipseGlyph"] = "☀︎";
      eclipseLine.dataset["eventId"] = "eclipse-ev-1";
      eclipseLine.dataset["bodyA"] = "sun";
      eclipseLine.dataset["bodyB"] = "moon";
      eclipseLine.setAttribute("points", "600,680 700,680");

      const incompleteEclipse = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "polyline",
      );

      incompleteEclipse.dataset["eclipse"] = "lunar";
      incompleteEclipse.setAttribute("points", "600,720 700,720");
      eclipsesLayer.append(eclipseLine, incompleteEclipse);
      spin.append(eclipsesLayer);
      aspectLine.dataset["angle"] = "90.2";
      aspectLine.dataset["compound"] = "t_square";
      aspectLine.setAttribute("points", "600,600 660,600");
      aspectsLayer.append(aspectLine);
      spin.append(aspectsLayer);
    }

    const { result } = renderHook(() =>
      useSkyfieldHover({ constellationCards: true, starCards: true }),
    );

    act(() => {
      result.current.updateHover(550, 550);
    });

    expect(result.current.hovered?.body?.slug).toBe("sun");

    act(() => {
      result.current.updateHover(630, 601);
    });

    expect(result.current.hovered?.aspect).toMatchObject({
      aspectSlug: "square",
      bodyASlug: "sun",
      bodyBSlug: "mars",
      compoundSlug: "t_square",
    });

    act(() => {
      result.current.updateHover(650, 680);
    });

    expect(result.current.hovered?.aspect?.aspectSlug).toBe("solar");
    expect(result.current.hovered?.aspect?.eventId).toBe("eclipse-ev-1");

    act(() => {
      result.current.updateHover(650, 720);
    });

    expect(result.current.hovered).toBeUndefined();

    // Hovering a body slug missing from published details returns undefined cleanly
    act(() => {
      publishSkyfieldDetails({
        bodies: [],
        constellations: [],
        drawnConstellations: new Set(),
        drawnStars: new Set(),
        namedStars: [],
      });
    });

    act(() => {
      result.current.updateHover(550, 550);
    });

    expect(result.current.hovered).toBeUndefined();

    // Hovering when no SVG is mounted returns undefined cleanly
    svg.remove();

    act(() => {
      result.current.updateHover(550, 550);
    });

    expect(result.current.hovered).toBeUndefined();
  });
});
