import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTE_PATHS_PROVIDERS,
  buildAttributePathsService,
} from "../../../../../testing/support/attribute-paths";
import { DETECTOR_TAGS } from "../../../../../testing/support/detector-tags";
import { EphemerisConstantsService } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { AttributeMetadataService } from "../attributes/modules/attribute-metadata/attribute-metadata.service";

import { AttributePathsService } from "./attribute-paths.service";
import { ASTEROID_PLACEMENT } from "./attribute-values.constants";
import { AttributeMapService } from "./modules/attribute-map/attribute-map.service";

import type { AttributePath } from "../attributes/attributes.types";

const AT = "2026-03-20T12:00:00Z";
const LATER = "2026-03-21T12:00:00Z";
const subject = buildAttributePathsService();

/** The paths an event with these raw tags is classified under. */
function classify(tags: string[], end = AT): AttributePath[] {
  return subject.classifyEvent({
    end: moment.utc(end),
    start: moment.utc(AT),
    tags,
  });
}

/** The classified paths as `Field: Value` text, sorted. */
function described(tags: string[], end = AT): string[] {
  return classify(tags, end)
    .map((path) => path.join(": "))
    .toSorted();
}

/** The values of one field. */
function under(
  paths: readonly AttributePath[],
  field: string,
): (string | undefined)[] {
  return paths.filter(([name]) => name === field).map(([, value]) => value);
}

describe(AttributePathsService, () => {
  let service: AttributePathsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(AttributePathsService, {
      providers: [EphemerisConstantsService, AttributeMapService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributePathsService, {
      providers: ATTRIBUTE_PATHS_PROVIDERS,
    });

    expect(instance).toBeInstanceOf(AttributePathsService);
  });

  it("ranks every minor planet once, with no gap", () => {
    const ranks = Object.values(ASTEROID_PLACEMENT).map(({ rank }) => rank);

    expect(ranks.toSorted((left, right) => left - right)).toStrictEqual(
      ranks.map((_rank, index) => index),
    );
  });

  describe("classifyEvent", () => {
    it.each([
      [
        "a sign transit",
        ["Ingress", "Mars", "Aries"],
        LATER,
        [
          "Body Class: Personal",
          "Body Polarity: Malefic",
          "Body Type: Planet",
          "Body: Mars",
          "Dignity: Domicile",
          "Duration: Days",
          "Element: Fire",
          "Event Type: Sign",
          "Modality: Cardinal",
          "Sign Polarity: Positive",
          "Sign Portion: Whole Sign",
          "Sign: Aries",
          "Temporality: Progressive",
        ],
      ],
      [
        "a simple aspect",
        ["Simple Aspect", "Major Aspect", "Trine", "Sun", "Moon", "Perfective"],
        AT,
        [
          "Aspect Nature: Soft",
          "Aspect Stage: Exact",
          "Aspect Type: Major",
          "Body Type: Luminary",
          "Body: Moon",
          "Body: Sun",
          "Event Type: Aspect",
          "Harmonic: Harmonic 3",
          "Simple Aspect: Trine",
          "Temporality: Perfective",
        ],
      ],
      [
        "a compound aspect",
        [
          "Compound Aspect",
          "Triple Aspect",
          "T Square",
          "Forming",
          "Sun",
          "Sun Focal",
        ],
        AT,
        [
          "Aspect Nature: Hard",
          "Aspect Stage: Forming",
          "Aspect Type: Compound",
          "Body Type: Luminary",
          "Body: Sun",
          "Compound Aspect: T Square",
          "Compound Size: 3 Bodies",
          "Event Type: Aspect",
          "Focal Body: Sun Focal",
          "Harmonic: Harmonic 4",
          "Temporality: Perfective",
        ],
      ],
      [
        "a stellium",
        ["Compound Aspect", "Stellium", "4 Body"],
        AT,
        [
          "Aspect Nature: Neutral",
          "Aspect Type: Compound",
          "Compound Aspect: Stellium",
          "Compound Size: 4 Bodies",
          "Event Type: Aspect",
          "Harmonic: Harmonic 1",
          "Temporality: Perfective",
        ],
      ],
      [
        "a station",
        ["Direction", "Retrograde", "Chiron"],
        AT,
        [
          "Body Class: Centaur",
          "Body Type: Asteroid",
          "Body: Chiron",
          "Direction: Retrograde",
          "Event Type: Planetary",
          "Temporality: Boundary",
        ],
      ],
      [
        "a retrograde span",
        ["Retrogrades"],
        LATER,
        [
          "Direction: Retrograde",
          "Duration: Days",
          "Event Type: Planetary",
          "Temporality: Progressive",
        ],
      ],
      [
        "a synodic phase",
        ["Planetary Phase", "Venusian", "Morning Rise"],
        AT,
        [
          "Body Class: Personal",
          "Body Polarity: Benefic",
          "Body Type: Planet",
          "Body: Venus",
          "Event Type: Planetary",
          "Synodic Phase: Morning Rise",
          "Temporality: Perfective",
        ],
      ],
      [
        "a solar year point",
        ["Annual Solar Cycle", "Solar", "Vernal Equinox"],
        AT,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Event Type: Solar",
          "Season: Spring",
          "Temporality: Perfective",
          "Year Division: Quarters",
          "Year Event: Vernal Equinox",
        ],
      ],
      [
        "a season span",
        ["Annual Solar Cycle", "Solar", "Winter"],
        LATER,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Duration: Days",
          "Event Type: Solar",
          "Season: Winter",
          "Temporality: Progressive",
          "Year Division: Quarters",
          "Year Event: Winter Season",
        ],
      ],
      [
        "a solar apsis",
        ["Annual Solar Cycle", "Solar", "Perihelion"],
        AT,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Event Type: Solar",
          "Solar Apsides: Perihelion",
          "Temporality: Perfective",
        ],
      ],
      [
        "a lunar phase",
        ["Monthly Lunar Cycle", "Lunar", "Full"],
        AT,
        [
          "Event Type: Lunar",
          "Lunar Phase: Full Moon",
          "Temporality: Perfective",
        ],
      ],
      [
        "a lunar apsis",
        ["Lunar Apsides", "Lunar", "Apogee"],
        AT,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Event Type: Lunar",
          "Lunar Apsides: Apogee",
          "Temporality: Perfective",
        ],
      ],
      [
        "a solar day point",
        ["Daily Solar Cycle", "Solar", "Sunrise"],
        AT,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Event Type: Terrestrial",
          "Solar Day: Sunrise",
          "Temporality: Perfective",
        ],
      ],
      [
        "a lunar day point",
        ["Daily Lunar Cycle", "Lunar", "Moonrise"],
        AT,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Event Type: Terrestrial",
          "Lunar Day: Moonrise",
          "Temporality: Perfective",
        ],
      ],
      [
        "a twilight",
        ["Twilight", "Civil Dawn"],
        AT,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Event Type: Terrestrial",
          "Temporality: Perfective",
          "Twilight: Civil Dawn",
        ],
      ],
      [
        "a night",
        ["Twilight", "Night", "Evening"],
        AT,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Event Type: Terrestrial",
          "Solar Day: Night",
          "Temporality: Perfective",
        ],
      ],
      [
        "an eclipse",
        ["Eclipse", "Lunar", "Total", "Geocentric", "Maximum"],
        AT,
        [
          "Body Type: Planet",
          "Body: Earth",
          "Eclipse Stage: Maximum",
          "Eclipse Type: Total Lunar",
          "Eclipse Viewpoint: Geocentric",
          "Event Type: Eclipse",
          "Temporality: Perfective",
        ],
      ],
    ])("classifies %s completely", (_name, tags, end, expected) => {
      expect(described(["Astronomy", "Astrology", ...tags], end)).toStrictEqual(
        expected,
      );
    });

    it.each([
      [0.5, "Minutes"],
      [59, "Minutes"],
      [60, "Hours"],
      [1440, "Days"],
      [10_080, "Weeks"],
      [43_200, "Months"],
      [525_600, "Years"],
      [5_256_000, "Decades"],
      [52_560_000, "Centuries"],
    ])("gives a span of %s minutes the %s duration", (minutes, unit) => {
      const end = moment.utc(AT).add(minutes, "minutes").toISOString();

      expect(under(classify(["Astronomy"], end), "Duration")).toStrictEqual([
        unit,
      ]);
    });

    it("gives an open span no duration and an instant none either", () => {
      const open = subject.classifyEvent({
        end: Infinity,
        start: moment.utc(AT),
        tags: ["Astronomy"],
      });

      expect(open).toStrictEqual([["Temporality", "Progressive"]]);
      expect(under(classify(["Astronomy"]), "Duration")).toStrictEqual([]);
    });

    it("files a boundary moment as Boundary alone", () => {
      expect(
        under(classify(["Ingress", "Boundary", "Moon"]), "Temporality"),
      ).toStrictEqual(["Boundary"]);
    });

    it.each([
      [["Ingress", "Decan", "Second Decan"], "Second Decan"],
      [["Ingress", "Peak", "Before Peak"], "First Half"],
      [["Ingress", "Peak", "After Peak"], "Second Half"],
      [["Ingress", "Peak"], "Second Half"],
      [["Ingress"], "Whole Sign"],
    ])("puts %j in the %s portion only", (tags, portion) => {
      expect(under(classify(tags), "Sign Portion")).toStrictEqual([portion]);
    });

    it.each([
      ["Sun", "Leo", "Domicile"],
      ["Sun", "Aries", "Exaltation"],
      ["Sun", "Aquarius", "Detriment"],
      ["Sun", "Libra", "Fall"],
      ["Pluto", "Aquarius", "Peregrine"],
    ])("gives %s's ingress into %s the %s dignity", (planet, sign, dignity) => {
      expect(
        under(classify(["Ingress", planet, sign]), "Dignity"),
      ).toStrictEqual([dignity]);
    });

    it.each([
      [["Ingress", "Chiron", "Leo"]],
      [["Simple Aspect", "Sun", "Leo"]],
    ])("gives %j no dignity", (tags) => {
      expect(under(classify(tags), "Dignity")).toStrictEqual([]);
    });

    it("refuses a raw tag no map knows, naming it", () => {
      expect(() => classify(["moon phase"])).toThrow('"moon phase"');
    });

    it.each([
      [["Eclipse", "Solar", "Annular"], ["Annular Solar"]],
      [["Eclipse", "Lunar", "Penumbral"], ["Penumbral Lunar"]],
      [["Eclipse", "Lunar"], []],
      [["Annual Solar Cycle", "Solar"], []],
    ])("gives %j the eclipse types %j", (tags, types) => {
      expect(under(classify(tags), "Eclipse Type")).toStrictEqual(types);
    });

    it.each(DETECTOR_TAGS)(
      "types every %s event a detector emits as %s",
      (_kind, type, tagSets) => {
        for (const tags of tagSets) {
          const paths = classify(["Astronomy", "Astrology", ...tags]);

          expect(under(paths, "Event Type")).toStrictEqual([type]);
        }
      },
    );

    it("links each value once", () => {
      expect(
        classify(["Twilight", "Night", "Night", "Twilight"]),
      ).toStrictEqual([
        ["Body", "Earth"],
        ["Body Type", "Planet"],
        ["Event Type", "Terrestrial"],
        ["Solar Day", "Night"],
        ["Temporality", "Perfective"],
      ]);
    });

    it("classifies every raw tag it maps under a known field and value", () => {
      const known = new Set(
        new AttributeMetadataService(new EphemerisConstantsService())
          .knownAttributePaths()
          .map((path) => subject.attributePathKey(path)),
      );
      const attributeMap = new AttributeMapService(
        new EphemerisConstantsService(),
      );
      const unknown = [
        attributeMap.sharedAttributeMap,
        ...Object.values(attributeMap.contextAttributeMaps),
      ]
        .flatMap((map) => Object.values(map).flat())
        .filter((path) => !known.has(subject.attributePathKey(path)));

      expect(unknown).toStrictEqual([]);
    });
  });

  it.each([
    ["Ostara to Beltane", "Eighths"],
    ["Post-Beltane", "Sixteenths"],
    ["Imbolc", "Eighths"],
    ["First Hexadecan", "Sixteenths"],
  ])("gives %s the one division %s", (name, division) => {
    expect(
      under(classify(["Annual Solar Cycle", name]), "Year Division"),
    ).toStrictEqual([division]);
  });

  describe("attributeNodeKey", () => {
    it("tells a root from a child, and children of different parents", () => {
      expect(subject.attributeNodeKey(null, "Mars")).not.toBe(
        subject.attributeNodeKey("parent", "Mars"),
      );
      expect(subject.attributeNodeKey("planet", "Mars")).not.toBe(
        subject.attributeNodeKey("sign", "Mars"),
      );
    });
  });

  describe("attributePathKey", () => {
    it("tells apart paths whose names join alike", () => {
      expect(subject.attributePathKey(["Sign", "Sign"])).not.toBe(
        subject.attributePathKey(["Sign Sign"]),
      );
    });
  });

  describe("attributeSlug", () => {
    it.each([
      ["Aspect", "aspect"],
      ["Sign Stay", "sign-stay"],
      ["Sign / Sign", "sign-sign"],
      ["  --Mars's  Retrograde!! ", "mars-s-retrograde"],
      ["Decan 2", "decan-2"],
    ])("slugs %s as %s", (name, slug) => {
      expect(service.attributeSlug(name)).toBe(slug);
    });

    it("refuses a name with no letters or digits", () => {
      expect(() => service.attributeSlug(" / ")).toThrow(
        "no letters or digits",
      );
    });
  });

  describe("attributeSlugPath", () => {
    it.each([
      [[], ""],
      [["Body"], "body"],
      [
        ["Body", "Asteroid", "Trans-Neptunian"],
        "body_asteroid_trans-neptunian",
      ],
    ])("joins the slugs of %j as %s", (path, slugPath) => {
      expect(service.attributeSlugPath(path)).toBe(slugPath);
    });
  });
});
