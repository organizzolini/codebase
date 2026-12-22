import { afterEach, describe, expect, it } from "vitest";

import {
  clearSkyfieldPlaybackKeyframes,
  resetSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  storeSkyfieldPlaybackKeyframe,
} from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import { publishSkyfieldAlmanac } from "../../../use-skyfield-overrides/skyfield-store.utilities";
import { EMPTY_SKYFIELD_ALMANAC } from "../../../use-skyfield/skyfield.constants";
import { PLEIADES_HIGHLIGHT_ATTRIBUTES } from "../../use-skyfield-camera.constants";

import {
  computeUprightSuffix,
  findSkyfieldGroups,
  highlightPleiadesStars,
  parseCameraMetrics,
  readBodyTargets,
  resetMotionState,
  sampleAndApplyPlaybackFrame,
  shouldLockSidereal,
  updateAspectElements,
  updateUprightMarkers,
} from "./skyfield-camera.utilities";

import type { SkyfieldMotionState } from "../../use-skyfield-camera.types";

function createMotionState(): SkyfieldMotionState {
  return {
    appliedAspectTimeMs: undefined,
    camera: {
      active: true,
      altitudeDegrees: 90,
      longitudeDegrees: -74,
      zoom: 0.4,
    },
    currentBodies: new Map(),
    currentSidereal: 120,
    focus: undefined,
    focusZoom: undefined,
    followPose: undefined,
    frameId: 0,
    initialized: true,
    lockedRangeStartMs: 1000,
    released: false,
    targetBodies: new Map(),
    targetCamera: {
      active: true,
      altitudeDegrees: 90,
      longitudeDegrees: -74,
      zoom: 0.4,
    },
    targetSidereal: 120,
  };
}

describe("skyfield-camera.utilities", () => {
  afterEach(() => {
    setSkyfieldPlaybackRange(0, 0);
    resetSkyfieldPlayback();
    clearSkyfieldPlaybackKeyframes();
  });

  it("finds mounted SVG groups and parses valid camera metrics", () => {
    const container = document.createElement("div");

    container.innerHTML =
      '<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800">' +
      '<g data-skyfield-spin="" data-skyfield-lst="120"></g></g></svg>';

    const groups = findSkyfieldGroups(container);

    expect(groups).toBeDefined();
    expect(
      groups === undefined
        ? undefined
        : parseCameraMetrics(groups.svg, groups.cameraGroup, groups.spinGroup),
    ).toStrictEqual({
      baseSidereal: 120,
      height: 800,
      referenceScale: 800,
      width: 1000,
    });
    expect(findSkyfieldGroups(null)).toBeUndefined();

    const invalidSvg = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg",
    );
    const invalidCamera = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "g",
    );
    const invalidSpin = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "g",
    );

    expect(
      parseCameraMetrics(invalidSvg, invalidCamera, invalidSpin),
    ).toBeUndefined();
  });

  it("locks sidereal rotation during playback and same-range pauses, and handles empty or missing aspect layers", () => {
    const motion = createMotionState();

    expect(
      shouldLockSidereal(motion, {
        currentTimeMs: 1000,
        playing: true,
        rangeStartMs: 1000,
      }),
    ).toBe(true);
    expect(
      shouldLockSidereal(motion, {
        currentTimeMs: 2000,
        playing: false,
        rangeStartMs: 2000,
      }),
    ).toBe(false);

    const container = document.createElement("div");

    container.innerHTML =
      '<svg viewBox="0 0 1000 800"><g data-skyfield-camera="" data-skyfield-scale="800">' +
      '<g data-skyfield-spin="" data-skyfield-lst="120"></g></g></svg>';

    expect(sampleAndApplyPlaybackFrame(null, motion)).toBe(false);
    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(false);

    setSkyfieldPlaybackRange(1000, 2000);
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup:
        '<g data-layer="aspects"><polyline points="0,0 1,1"></polyline></g>',
      bodies: [],
      timeMs: 1000,
    });
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "",
      bodies: [],
      timeMs: 2000,
    });

    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);
    expect(container.querySelector('[data-layer="aspects"]')).not.toBeNull();
    // Repeated call within same bracket skips redundant layer replacement
    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);

    // Switching to empty or non-aspect markup removes existing aspect layer cleanly
    motion.appliedAspectTimeMs = undefined;
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "",
      bodies: [],
      timeMs: 1000,
    });

    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);
    expect(container.querySelector('[data-layer="aspects"]')).toBeNull();

    motion.appliedAspectTimeMs = undefined;
    storeSkyfieldPlaybackKeyframe({
      aspectsMarkup: "<g></g>",
      bodies: [],
      timeMs: 1000,
    });

    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);
    expect(container.querySelector('[data-layer="aspects"]')).toBeNull();

    // When client-side almanac overlays own the aspects layer, empty API keyframe markup leaves it intact
    const spin = container.querySelector("[data-skyfield-spin]");

    if (spin !== null) {
      spin.innerHTML =
        '<g data-layer="aspects"><polyline data-aspect="trine" points="0,0 10,10"></polyline></g>';
    }

    publishSkyfieldAlmanac({
      aspects: [],
      bodies: ["sun"],
      bodyEvents: new Map(),
      eclipses: [],
      signs: [],
      wheel: [],
    });
    motion.appliedAspectTimeMs = undefined;

    expect(sampleAndApplyPlaybackFrame(container, motion)).toBe(true);
    expect(
      container.querySelector('[data-layer="aspects"] polyline'),
    ).not.toBeNull();

    publishSkyfieldAlmanac(EMPTY_SKYFIELD_ALMANAC);
  });

  it("updates aspect polylines and midpoint glyphs while skipping missing endpoints", () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.innerHTML =
      '<g data-skyfield-spin="">' +
      '<polyline data-body-a="sun" data-body-b="moon" points="0,0 1,1"></polyline>' +
      '<text data-body-a="sun" data-body-b="moon"></text>' +
      '<polyline data-body-a="sun" data-body-b="missing" points="9,9 8,8"></polyline>' +
      "</g>";

    const spin = svg.querySelector<SVGElement>("[data-skyfield-spin]");

    if (spin === null) {
      throw new Error("missing spin group");
    }

    updateAspectElements(
      spin,
      new Map([
        ["moon", { x: 30, y: 40 }],
        ["sun", { x: 10, y: 20 }],
      ]),
      "rotate(15)",
    );

    expect(
      spin
        .querySelector('polyline[data-body-b="moon"]')
        ?.getAttribute("points"),
    ).toBe("10.0,20.0 30.0,40.0");
    expect(spin.querySelector("text")?.getAttribute("transform")).toBe(
      "translate(20.0 30.0) rotate(15)",
    );
    expect(
      spin
        .querySelector('polyline[data-body-b="missing"]')
        ?.getAttribute("points"),
    ).toBe("9,9 8,8");
  });

  it("highlights each named Pleiades star the sky draws and leaves other stars alone", () => {
    const spinGroup = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "g",
    );
    const pleiades = [
      17_489, 17_499, 17_531, 17_573, 17_579, 17_608, 17_702, 17_847, 17_851,
    ];

    // 1770 is a prefix of Alcyone's 17702, and Atlas (17847) is missing from the sky.
    spinGroup.innerHTML = [...pleiades, 1770, 21_421]
      .filter((hipparcosNumber) => hipparcosNumber !== 17_847)
      .map(
        (hipparcosNumber) =>
          `<circle data-star="${String(hipparcosNumber)}|4.00|3.79|24.10|-0.09"></circle>`,
      )
      .join("");

    highlightPleiadesStars(spinGroup);

    const highlighted = Array.from(
      spinGroup.querySelectorAll<SVGElement>("[data-star][stroke]"),
      (star) => Number(star.dataset["star"]?.split("|")[0]),
    );

    expect(highlighted).toStrictEqual(
      pleiades.filter((hipparcosNumber) => hipparcosNumber !== 17_847),
    );
    expect(spinGroup.firstElementChild?.getAttribute("fill")).toBe(
      PLEIADES_HIGHLIGHT_ATTRIBUTES.fill,
    );
  });

  it("computes upright suffixes, reads body targets, updates upright markers, and resets motion state", () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.innerHTML =
      '<g data-skyfield-spin="" data-skyfield-lst="bad">' +
      '<g data-skyfield-upright="" data-body="sun" data-x="10" data-y="20"></g>' +
      '<g data-skyfield-upright="" data-body="moon"></g>' +
      '<g data-skyfield-upright="" data-x="5" data-y="6"></g>' +
      "</g>";

    const spin = svg.querySelector<SVGElement>("[data-skyfield-spin]");

    if (spin === null) {
      throw new Error("missing spin group");
    }

    const motion = createMotionState();

    motion.currentSidereal = undefined;

    expect(computeUprightSuffix(spin, motion)).toContain("rotate(0.000)");

    spin.dataset["skyfieldLst"] = "45";

    expect(computeUprightSuffix(spin, motion)).toContain("rotate(45.000)");

    delete spin.dataset["skyfieldLst"];

    expect(computeUprightSuffix(spin, motion)).toContain("rotate(0.000)");

    motion.currentSidereal = 90;

    expect(computeUprightSuffix(spin, motion)).toContain("rotate(90.000)");
    expect(readBodyTargets(spin).get("sun")).toStrictEqual({ x: 10, y: 20 });

    updateUprightMarkers(
      spin,
      new Map([["sun", { x: 12, y: 24 }]]),
      "rotate(0) scale(1)",
    );

    expect(
      spin.querySelector<SVGElement>('[data-body="sun"]')?.dataset["liveX"],
    ).toBe("12.0");
    expect(
      spin
        .querySelector<SVGElement>('[data-body="moon"]')
        ?.getAttribute("transform"),
    ).toBeNull();

    resetMotionState(motion);

    expect(motion.initialized).toBe(false);
    expect(motion.currentBodies.size).toBe(0);
  });
});
