import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  publishSkyfieldAlmanac,
  publishSkyfieldDetails,
} from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../../../../hooks/use-skyfield/skyfield.constants";

import { findClickedTarget } from "./skyfield-click.utilities";
import { useSkyfieldHover } from "./use-skyfield-hover";

import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldHoverTarget } from "../../use-skyfield-explorer.types";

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

const BODY = '<g data-body="mars" data-x="100" data-y="100"></g>';
const SIRIUS = "32349|-1.46|6.752|-16.72|0.00|Sirius";
const ASPECT =
  '<g data-layer="aspects"><polyline data-aspect="trine" data-body-a="venus" data-body-b="mars" points="80,100 120,100"></polyline></g>';
const CONSTELLATION =
  '<g data-constellation="Ori"><polyline points="80,100 120,100"></polyline></g>';

/** The target a hover card is about. */
function carded(
  hovered: SkyfieldHoverTarget | undefined,
): SkyfieldTarget | undefined {
  const { aspect, body, constellation, star: hoveredStar } = hovered ?? {};

  if (body !== undefined) {
    return { kind: "body", slug: body.slug };
  }

  if (hoveredStar !== undefined) {
    return { hipparcosNumber: hoveredStar.hipparcosNumber, kind: "star" };
  }

  if (constellation !== undefined) {
    return { kind: "constellation", slug: constellation.name.toLowerCase() };
  }

  if (aspect === undefined) {
    return undefined;
  }

  return aspect.aspectSlug === "solar"
    ? { kind: "eclipse", slug: "solar" }
    : {
        bodySlugs: [aspect.bodyASlug, aspect.bodyBSlug].toSorted(),
        kind: "aspect",
        slug: aspect.aspectSlug,
      };
}

/** What hovering a point puts on the card. */
function hover(
  x: number,
  y: number,
  starCards = true,
): SkyfieldHoverTarget | undefined {
  const { result, unmount } = renderHook(() =>
    useSkyfieldHover({ constellationCards: true, starCards }),
  );

  act(() => {
    result.current.updateHover(x, y);
  });

  const { hovered } = result.current;

  unmount();

  return hovered;
}

/** Mounts a sky; labels named in `boxes` get that screen box, as jsdom lays nothing out. */
function mountSky(
  markup: string,
  boxes: Readonly<Record<string, readonly [number, number]>> = {},
): SVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

  svg.innerHTML = `<g data-skyfield-spin="">${markup}</g>`;
  document.body.append(svg);

  const spin = svg.querySelector<SVGElement>("[data-skyfield-spin]") ?? svg;

  Object.defineProperty(spin, "getScreenCTM", {
    configurable: true,
    value: () => IDENTITY_MATRIX,
  });
  Object.defineProperty(globalThis, "SVGGraphicsElement", {
    configurable: true,
    value: SVGElement,
  });

  // A 20 by 10 box centered on the point.
  for (const [selector, [x, y]] of Object.entries(boxes)) {
    Object.defineProperty(
      svg.querySelector(selector),
      "getBoundingClientRect",
      {
        value: () => ({
          bottom: y + 5,
          height: 10,
          left: x - 10,
          right: x + 10,
          top: y - 5,
          width: 20,
        }),
      },
    );
  }

  return spin;
}

/** Details naming the body and the figure the mounted skies draw. */
function publishDetails(): void {
  publishSkyfieldDetails({
    bodies: [{ slug: "mars" } as never],
    constellations: [
      {
        designation: "Ori",
        edgeCount: 1,
        isZodiac: false,
        name: "Orion",
        starCount: 0,
        stars: [],
      },
    ],
    drawnConstellations: new Set(),
    drawnStars: new Set(),
    namedStars: [],
  });
}

/** The almanac with one compound pattern's edge. */
function publishGrandTrine(): void {
  publishSkyfieldAlmanac({
    ...EMPTY_SKYFIELD_ALMANAC,
    aspects: [
      {
        bodyASlug: "venus",
        bodyBSlug: "mars",
        bodySlugs: ["venus", "mars", "jupiter"],
        color: "#c084fc",
        compoundSlug: "grand_trine",
        eventId: "event-1",
        glyph: "✦",
        group: "compound",
        name: "Grand Trine",
        slug: "grand_trine",
      },
    ],
  });
}

/** A star circle at a point. */
function star(data: string, x = 100, y = 100): string {
  return `<circle data-star="${data}" cx="${String(x)}" cy="${String(y)}" r="1"></circle>`;
}

describe(findClickedTarget, () => {
  afterEach(() => {
    document.body.innerHTML = "";
    publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
    publishSkyfieldDetails({
      bodies: [],
      constellations: [],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });
  });

  it("finds nothing with no sky or on empty sky", () => {
    expect(findClickedTarget(100, 100)).toBeUndefined();

    mountSky(BODY);

    expect(findClickedTarget(400, 400)).toBeUndefined();
  });

  it("finds a body within 18 pixels, where it is drawn now", () => {
    const spin = mountSky(BODY);

    expect(findClickedTarget(117, 100)).toStrictEqual({
      kind: "body",
      slug: "mars",
    });
    expect(findClickedTarget(119, 100)).toBeUndefined();

    const marker = spin.querySelector<SVGElement>("[data-body]");

    Object.assign(marker?.dataset ?? {}, { liveX: "300", liveY: "300" });

    expect(findClickedTarget(100, 100)).toBeUndefined();
    expect(findClickedTarget(300, 300)).toStrictEqual({
      kind: "body",
      slug: "mars",
    });
  });

  it("finds a body by a phase, retrograde or dignity mark", () => {
    mountSky(
      '<g data-layer="body-overlays"><g data-body="moon" data-overlay-body="moon" data-x="100" data-y="100"><g data-motion="retrograde"></g></g></g>',
    );

    expect(findClickedTarget(110, 100)).toStrictEqual({
      kind: "body",
      slug: "moon",
    });
  });

  it.each([
    ["data-sign", "leo", { kind: "sign", slug: "leo" }],
    ["data-wheel", "beltane", { kind: "division", slug: "beltane" }],
    ["data-wheel-season", "spring", { kind: "season", slug: "spring" }],
    ["data-solar-apsis", "aphelion", { kind: "apsis", slug: "aphelion" }],
  ])("finds a %s label within 4 pixels of its box", (name, value, target) => {
    mountSky(`<g ${name}="${value}"></g>`, { [`[${name}]`]: [100, 100] });

    expect(findClickedTarget(100, 100)).toStrictEqual(target);
    expect(findClickedTarget(114, 100)).toStrictEqual(target);
    expect(findClickedTarget(100, 109)).toStrictEqual(target);
    expect(findClickedTarget(115, 100)).toBeUndefined();
  });

  it("ignores a label that is not laid out", () => {
    mountSky('<g data-sign="leo"></g>');

    expect(findClickedTarget(0, 0)).toBeUndefined();
  });

  it("finds a star, named or bright within 10 pixels and any other within 4 pixels", () => {
    mountSky(
      star(SIRIUS) +
        star("999999|2.50|1|2|0", 200) +
        star("888888|6.00|1|2|0", 300),
    );

    expect(findClickedTarget(107, 100)).toStrictEqual({
      hipparcosNumber: 32_349,
      kind: "star",
    });
    expect(findClickedTarget(111, 100)).toBeUndefined();
    expect(findClickedTarget(207, 100)).toStrictEqual({
      hipparcosNumber: 999_999,
      kind: "star",
    });
    expect(findClickedTarget(303, 100)).toStrictEqual({
      hipparcosNumber: 888_888,
      kind: "star",
    });
    expect(findClickedTarget(307, 100)).toBeUndefined();
  });

  it("gives a faint star 7 pixels away to the constellation line, and Sirius the click", () => {
    const faint = mountSky(star("888888|6.00|1|2|0", 100, 107) + CONSTELLATION);

    publishSkyfieldDetails({
      bodies: [],
      constellations: [
        {
          designation: "Ori",
          edgeCount: 1,
          isZodiac: false,
          name: "Orion",
          starCount: 0,
          stars: [],
        },
      ],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });

    expect(findClickedTarget(100, 100)).toStrictEqual({
      kind: "constellation",
      slug: "orion",
    });

    Object.assign(
      faint.querySelector<SVGElement>("[data-star]")?.dataset ?? {},
      { star: SIRIUS },
    );

    expect(findClickedTarget(100, 100)).toStrictEqual({
      hipparcosNumber: 32_349,
      kind: "star",
    });
  });

  it("gives a faint star the wider reach only when it has a name", () => {
    const sky = mountSky(
      star("17489|5.45|3.747|24.29|-0.04|Celaeno", 100, 107),
    );

    expect(findClickedTarget(100, 100)).toStrictEqual({
      hipparcosNumber: 17_489,
      kind: "star",
    });

    Object.assign(sky.querySelector<SVGElement>("[data-star]")?.dataset ?? {}, {
      star: "17489|5.45|3.747|24.29|-0.04",
    });

    expect(findClickedTarget(100, 100)).toBeUndefined();
  });

  it("falls through a star numbered 0 and an unknown slug", () => {
    mountSky(
      `<g data-body="vulcan" data-x="100" data-y="100"></g>${star(
        "0|1.00|1|2|0",
      )}<g data-layer="aspects"><polyline data-aspect="bad" data-body-a="sun" data-body-b="moon" points="80,100 120,100"></polyline></g>` +
        `<g data-constellation="Ursa Major"><polyline points="80,100 120,100"></polyline></g>`,
    );

    expect(findClickedTarget(100, 100)).toStrictEqual({
      kind: "constellation",
      slug: "ursa_major",
    });
  });

  it("finds an aspect line within 12 pixels and a constellation line within 16 pixels", () => {
    mountSky(
      `${
        ASPECT
      }<g data-constellation="Orion"><polyline points="80,300 120,300"></polyline></g>`,
    );

    expect(findClickedTarget(100, 111)).toStrictEqual({
      bodySlugs: ["mars", "venus"],
      kind: "aspect",
      slug: "trine",
    });
    expect(findClickedTarget(100, 113)).toBeUndefined();
    expect(findClickedTarget(100, 315)).toStrictEqual({
      kind: "constellation",
      slug: "orion",
    });
    expect(findClickedTarget(100, 317)).toBeUndefined();
  });

  it("takes a compound pattern's bodies from its event, or falls through without it", () => {
    mountSky(
      '<g data-layer="aspects"><polyline data-aspect="grand_trine" data-compound="grand_trine" data-event-id="event-1" data-body-a="venus" data-body-b="mars" points="80,100 120,100"></polyline></g>' +
        '<g data-constellation="Orion"><polyline points="80,100 120,100"></polyline></g>',
    );

    expect(findClickedTarget(100, 100)).toStrictEqual({
      kind: "constellation",
      slug: "orion",
    });

    publishGrandTrine();

    expect(findClickedTarget(100, 100)).toStrictEqual({
      bodySlugs: ["jupiter", "mars", "venus"],
      kind: "aspect",
      slug: "grand_trine",
    });
  });

  it("takes the line drawn on top where an eclipse lies along an aspect", () => {
    // One side of a pattern runs the same way as the eclipse, end for end.
    mountSky(
      '<g data-layer="aspects"><polyline data-aspect="t_square" data-body-a="moon" data-body-b="sun" points="179.8,745.8 -253.2,-908.1"></polyline></g>' +
        '<g data-layer="eclipses"><polyline data-eclipse="lunar" data-body-a="sun" data-body-b="moon" points="-253.2,-908.1 179.8,745.8"></polyline></g>',
    );
    // Points along the lines, where rounding puts either one a hair nearer.
    const along = [0.1, 0.23, 0.37, 0.5, 0.61, 0.77, 0.9].map((ratio) => ({
      x: -253.2 + 433 * ratio,
      y: -908.1 + 1653.9 * ratio,
    }));

    expect(along.map(({ x, y }) => findClickedTarget(x + 3, y))).toStrictEqual(
      along.map(() => ({ kind: "eclipse", slug: "lunar" })),
    );
  });

  it("keeps the nearer of two bodies when the one on top is clearly farther", () => {
    mountSky(
      '<g data-body="mars" data-x="101" data-y="100"></g><g data-body="venus" data-x="103" data-y="100"></g>',
    );

    expect(findClickedTarget(100, 100)).toStrictEqual({
      kind: "body",
      slug: "mars",
    });
  });

  it("finds an eclipse line", () => {
    mountSky(
      '<g data-layer="eclipses"><polyline data-eclipse="solar" data-body-a="sun" data-body-b="moon" points="80,100 120,100"></polyline></g>',
    );

    expect(findClickedTarget(100, 110)).toStrictEqual({
      kind: "eclipse",
      slug: "solar",
    });
  });

  it.each([
    ["a body over a label", `${BODY}<g data-sign="leo"></g>`, "body"],
    ["a label over a star", `<g data-sign="leo"></g>${star(SIRIUS)}`, "sign"],
    ["a star over an aspect", ASPECT + star(SIRIUS, 100, 107), "star"],
    ["an aspect over a constellation", CONSTELLATION + ASPECT, "aspect"],
  ])("gives the click to %s", (_name, markup, kind) => {
    mountSky(
      markup,
      markup.includes("data-sign") ? { "[data-sign]": [100, 100] } : {},
    );
    publishSkyfieldDetails({
      bodies: [],
      constellations: [
        {
          designation: "Ori",
          edgeCount: 1,
          isZodiac: false,
          name: "Orion",
          starCount: 0,
          stars: [],
        },
      ],
      drawnConstellations: new Set(),
      drawnStars: new Set(),
      namedStars: [],
    });

    expect(findClickedTarget(100, 100)?.kind).toBe(kind);
  });

  describe("the hover card and the click", () => {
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

    it.each([
      ["a body", BODY],
      ["a star", star(SIRIUS)],
      ["an aspect", ASPECT],
      [
        "an eclipse",
        '<g data-layer="eclipses"><polyline data-eclipse="solar" data-body-a="sun" data-body-b="moon" points="80,100 120,100"></polyline></g>',
      ],
      ["a constellation", CONSTELLATION],
      ["a star on an aspect line", ASPECT + star(SIRIUS)],
    ])("name the same target for %s", (_name, markup) => {
      mountSky(markup);
      publishDetails();

      const target = findClickedTarget(100, 100);

      expect(target).toBeDefined();
      expect(carded(hover(100, 100))).toStrictEqual(target);
    });

    it("shows no card for a sign label over a constellation line", () => {
      mountSky(`<g data-sign="leo"></g>${CONSTELLATION}`, {
        "[data-sign]": [100, 100],
      });
      publishDetails();

      expect(hover(100, 100)).toBeUndefined();
    });

    it("shows the constellation where a faint star is out of the click's reach", () => {
      mountSky(star("888888|6.00|1|2|0", 100, 107) + CONSTELLATION);
      publishDetails();

      expect(hover(100, 100)?.constellation?.name).toBe("Orion");
    });

    it("shows nothing behind a star whose cards are off, which still clicks", () => {
      mountSky(star(SIRIUS) + CONSTELLATION);
      publishDetails();

      expect(hover(100, 100, false)).toBeUndefined();
      expect(findClickedTarget(100, 100)).toStrictEqual({
        hipparcosNumber: 32_349,
        kind: "star",
      });
    });

    it("shows no card for a star without a Hipparcos number", () => {
      mountSky(star("0|1.00|1|2|0"));

      expect(hover(100, 100)).toBeUndefined();
    });
  });
});
