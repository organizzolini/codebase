import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../testing/calendar/calendar-builders";
import {
  fieldRule,
  filterGroup,
} from "../../../../../../../testing/event-filters";

import {
  computeFocusTarget,
  createDefaultSkyfieldFilter,
  eclipticToEquatorial,
  formatSkyfieldHoverCard,
  getEmptySkyfieldDetails,
  getEmptySkyfieldFacets,
  getSkyfieldDetails,
  getSkyfieldFacets,
  publishLiveSkyfieldCamera,
  publishSkyfieldDetails,
  publishSkyfieldFacets,
  readBaseLocalSiderealDegrees,
  resolveSkyfieldFilterSelections,
  roundAngle,
  subscribeLiveSkyfieldCamera,
  subscribeSkyfieldDetails,
  subscribeSkyfieldFacets,
  wrapLongitude,
} from "./skyfield-details.utilities";

describe("skyfield-details.utilities", () => {
  it("converts ecliptic longitudes to equatorial coordinates", () => {
    const vernalEquinox = eclipticToEquatorial(0);
    const summerSolstice = eclipticToEquatorial(90);

    expect(vernalEquinox.rightAscensionHours).toBeCloseTo(0, 3);
    expect(vernalEquinox.declinationDegrees).toBeCloseTo(0, 3);
    expect(summerSolstice.rightAscensionHours).toBeCloseTo(6, 3);
    expect(summerSolstice.declinationDegrees).toBeCloseTo(23.44, 1);
  });

  it("computes camera targets that center a celestial point", () => {
    const target = computeFocusTarget(
      { declinationDegrees: 13.5, rightAscensionHours: 10 },
      50,
      120,
    );

    expect(target).toStrictEqual({
      altBottom: -31.5,
      lon: 136,
      vFov: 50,
    });
  });

  it("notifies subscribers when details or live camera poses are published", () => {
    const detailListener = vi.fn();
    const cameraListener = vi.fn();
    const unsubscribeDetails = subscribeSkyfieldDetails(detailListener);
    const unsubscribeCamera = subscribeLiveSkyfieldCamera(cameraListener);

    publishSkyfieldDetails({ bodies: [], constellations: [] });
    publishLiveSkyfieldCamera({
      altitudeDegrees: 60,
      longitudeDegrees: -74,
      zoom: 0.5,
    });

    expect(detailListener).toHaveBeenCalledTimes(1);
    expect(getSkyfieldDetails()).toStrictEqual({
      bodies: [],
      constellations: [],
    });
    expect(cameraListener).toHaveBeenCalledWith({
      altitudeDegrees: 60,
      longitudeDegrees: -74,
      zoom: 0.5,
    });

    unsubscribeDetails();
    unsubscribeCamera();
  });

  it("evaluates real Sign, Body, and Aspect database tag filter rules including elements, specialty, compound, parent expansion, and is_none_of", () => {
    const skyFacets = [
      facet({
        id: "root-sign",
        name: "Sign",
        values: [
          facetValue({
            count: 12,
            depth: 1,
            id: "tag-zodiac",
            name: "Zodiac",
            path: "Zodiac",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "tag-aries",
            name: "Aries",
            path: "Zodiac / Aries",
          }),
          facetValue({
            count: 3,
            depth: 2,
            id: "tag-fire",
            name: "Fire",
            path: "Element / Fire",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "tag-aries",
            name: "Aries",
            path: "Element / Fire / Aries",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "tag-leo",
            name: "Leo",
            path: "Element / Fire / Leo",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "tag-sagittarius",
            name: "Sagittarius",
            path: "Element / Fire / Sagittarius",
          }),
        ],
      }),
      facet({
        id: "root-body",
        name: "Body",
        values: [
          facetValue({
            count: 2,
            depth: 1,
            id: "tag-luminary",
            name: "Luminary",
            path: "Luminary",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "tag-sun",
            name: "Sun",
            path: "Luminary / Sun",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "tag-moon",
            name: "Moon",
            path: "Luminary / Moon",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "tag-pluto",
            name: "Pluto",
            path: "Planet / Pluto",
          }),
        ],
      }),
      facet({
        id: "root-aspect",
        name: "Aspect",
        values: [
          facetValue({
            count: 5,
            depth: 2,
            id: "tag-major",
            name: "Major",
            path: "Simple / Major",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "tag-conjunct",
            name: "Conjunct",
            path: "Simple / Major / Conjunct",
          }),
          facetValue({
            count: 2,
            depth: 2,
            id: "tag-specialty",
            name: "Specialty",
            path: "Simple / Specialty",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "tag-quintile",
            name: "Quintile",
            path: "Simple / Specialty / Quintile",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "tag-compound",
            name: "Compound",
            path: "Compound",
          }),
          facetValue({
            count: 1,
            depth: 3,
            id: "tag-grand-trine",
            name: "Grand Trine",
            path: "Compound / Triple / Grand Trine",
          }),
        ],
      }),
    ];

    const facetListener = vi.fn<() => void>();
    const unsubscribeFacets = subscribeSkyfieldFacets(facetListener);

    expect(getEmptySkyfieldFacets()).toStrictEqual([]);

    publishSkyfieldFacets(skyFacets);
    publishSkyfieldFacets(skyFacets);

    expect(facetListener).toHaveBeenCalledTimes(1);
    expect(getSkyfieldFacets()).toBe(skyFacets);

    unsubscribeFacets();

    const defaultFilter = createDefaultSkyfieldFilter([
      ...skyFacets,
      facet({
        id: "root-other",
        name: "Daily",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "tag-rise",
            name: "Rise",
            path: "Rise",
          }),
        ],
      }),
    ]);

    expect(defaultFilter.rules).toHaveLength(3);
    expect(createDefaultSkyfieldFilter([]).rules).toStrictEqual([]);

    // Fallback when Sign or Aspect facets have leaf tags without parent folders
    const leafOnly = createDefaultSkyfieldFilter([
      facet({
        id: "root-sign",
        name: "Sign",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "tag-aries",
            name: "Aries",
            path: "Aries",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "tag-domicile",
            name: "Domicile",
            path: "Domicile",
          }),
        ],
      }),
      facet({
        id: "root-aspect",
        name: "Aspect",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "tag-trine",
            name: "Trine",
            path: "Trine",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "tag-quincunx",
            name: "Quincunx",
            path: "Quincunx",
          }),
        ],
      }),
    ]);

    expect(leafOnly.rules).toHaveLength(2);

    // Body-only rule with missing Sign and Aspect facets returns empty signs and aspects
    const bodyOnly = resolveSkyfieldFilterSelections(
      filterGroup("and", fieldRule("tag:root-body", "is_any_of", ["tag-sun"])),
      skyFacets.slice(1, 2),
    );

    expect(bodyOnly).toStrictEqual({ aspects: [], bodies: ["sun"], signs: [] });

    const defaults = resolveSkyfieldFilterSelections(undefined, skyFacets);

    expect(defaults.bodies).toHaveLength(10);
    expect(defaults.signs).toHaveLength(12);
    expect(defaults.aspects).toStrictEqual(["major"]);

    const calendarOnly = resolveSkyfieldFilterSelections(
      filterGroup("and", fieldRule("tag:lunar", "is_any_of", ["full-moon"])),
      skyFacets,
    );

    expect(calendarOnly).toStrictEqual(defaults);

    const empty = resolveSkyfieldFilterSelections(
      filterGroup("and"),
      skyFacets,
    );

    expect(empty).toStrictEqual({ aspects: [], bodies: [], signs: [] });

    const filtered = resolveSkyfieldFilterSelections(
      filterGroup(
        "and",
        fieldRule("tag:root-sign", "is_any_of", ["tag-fire"]),
        fieldRule("tag:root-body", "is_none_of", ["tag-pluto"]),
        fieldRule("tag:root-aspect", "is_any_of", [
          "tag-specialty",
          "tag-compound",
        ]),
      ),
      skyFacets,
    );

    expect(filtered.signs).toStrictEqual(["aries", "leo", "sagittarius"]);
    expect(filtered.bodies).not.toContain("pluto");
    expect(filtered.bodies).toHaveLength(9);
    expect(filtered.aspects).toContain("quintile");
    expect(filtered.aspects).toContain("grand_trine");

    const draftRule = resolveSkyfieldFilterSelections(
      filterGroup(
        "and",
        fieldRule("tag:root-body", "is_any_of", "not-an-array"),
      ),
      skyFacets,
    );

    expect(draftRule.bodies).toHaveLength(10);
    expect(draftRule.aspects).toStrictEqual([]);
    expect(draftRule.signs).toStrictEqual([]);

    const aspectOnly = resolveSkyfieldFilterSelections(
      filterGroup(
        "and",
        fieldRule("tag:root-aspect", "is_none_of", ["tag-major"]),
      ),
      skyFacets.slice(2),
    );

    expect(aspectOnly.bodies).toStrictEqual([]);
    expect(aspectOnly.signs).toStrictEqual([]);
    expect(aspectOnly.aspects).not.toContain("conjunct");
    expect(aspectOnly.aspects).toContain("quintile");
  });

  it("formats hover cards for stars without Hipparcos ids and zodiac constellations without magnitudes", () => {
    const anonymousStar = formatSkyfieldHoverCard({
      star: {
        colorIndex: -0.1,
        declinationDegrees: -12,
        hipparcosNumber: 0,
        magnitude: 4.5,
        rightAscensionHours: 3.5,
      },
    });
    const zodiacConstellation = formatSkyfieldHoverCard({
      constellation: {
        designation: "Ari",
        edgeCount: 3,
        isZodiac: true,
        name: "Aries",
        starCount: 4,
        stars: [],
      },
    });

    expect(anonymousStar?.title).toBe("Catalog star");
    expect(anonymousStar?.tags).toStrictEqual([]);
    expect(zodiacConstellation?.tags).toStrictEqual(["Ari", "Zodiac"]);
    expect(readBaseLocalSiderealDegrees()).toBeGreaterThanOrEqual(0);

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.innerHTML = '<g data-skyfield-spin="" data-skyfield-lst="215.5"></g>';
    document.body.append(svg);

    expect(readBaseLocalSiderealDegrees()).toBe(215.5);

    svg.remove();

    expect(getEmptySkyfieldDetails()).toStrictEqual({
      bodies: [],
      constellations: [],
    });
    expect(wrapLongitude(-180)).toBe(180);
    expect(Object.is(roundAngle(-0.01), 0)).toBe(true);
  });
});
