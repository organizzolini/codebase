import _ from "lodash";
import moment from "moment-timezone";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  buildTagPathsService,
  TAG_PATHS_PROVIDERS,
} from "../../../../../testing/support/tag-paths";
import { EphemerisConstantsService } from "../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { bodies } from "../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { aspects } from "../../../perfective/modules/aspects/aspects.constants";

import { TagMapService } from "./modules/tag-map/tag-map.service";
import { TagParentsService } from "./modules/tag-parents/tag-parents.service";
import {
  ASTEROID_PLACEMENT,
  BODY_CLASS_BY_BODY,
  POINT_NAMES,
  POINT_SUBGROUP_BY_POINT,
} from "./tag-dimensions.constants";
import { TagPathsService } from "./tag-paths.service";

import type { TagPath } from "../tags/tags.types";

const AT = "2026-03-20T12:00:00Z";
const LATER = "2026-03-21T12:00:00Z";

/** The paths an event with these raw tags is classified under. */
function classify(tags: string[], end = AT): TagPath[] {
  return buildTagPathsService().classifyEvent({
    end: moment.utc(end),
    start: moment.utc(AT),
    tags,
  });
}

/** The harmonic paths, which sit under Aspect. */
function harmonics(paths: readonly TagPath[]): TagPath[] {
  return paths.filter(
    ([root, branch]) => root === "Aspect" && branch === "Harmonic",
  );
}

/** The paths under one root. */
function under(paths: readonly TagPath[], root: string): TagPath[] {
  return paths.filter(([first]) => first === root);
}

describe(TagPathsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TagPathsService, {
      providers: TAG_PATHS_PROVIDERS,
    });

    expect(instance).toBeInstanceOf(TagPathsService);
  });

  const subject = buildTagPathsService();
  const tagMapService = new TagMapService(new EphemerisConstantsService());
  const tagParentsService = new TagParentsService(tagMapService);

  it("ranks every minor planet once, with no gap", () => {
    const ranks = Object.values(ASTEROID_PLACEMENT).map(({ rank }) => rank);

    expect(ranks.toSorted((left, right) => left - right)).toStrictEqual(
      ranks.map((_rank, index) => index),
    );
  });

  describe("classifyEvent", () => {
    it.each([
      [0.5, "Minutes"],
      [1, "Minutes"],
      [59, "Minutes"],
      [60, "Hours"],
      [1439, "Hours"],
      [1440, "Days"],
      [10_079, "Days"],
      [10_080, "Weeks"],
      [43_199, "Weeks"],
      [43_200, "Months"],
      [131_040, "Months"],
      [525_599, "Months"],
      [525_600, "Years"],
      [5_255_999, "Years"],
      [5_256_000, "Decades"],
      [52_559_999, "Decades"],
      [52_560_000, "Centuries"],
    ])(
      "gives a span of %s minutes the %s duration, and only that one",
      (minutes, unit) => {
        const end = moment.utc(AT).add(minutes, "minutes").toISOString();
        const durations = under(classify(["Astronomy"], end), "Temporality");

        expect(durations).toStrictEqual([["Temporality", "Progressive", unit]]);
      },
    );

    it("files an open span under Progressive alone, its length unknown", () => {
      const paths = buildTagPathsService().classifyEvent({
        end: Infinity,
        start: moment.utc("2090-01-01T00:00:00Z"),
        tags: ["Astronomy"],
      });

      expect(under(paths, "Temporality")).toStrictEqual([
        ["Temporality", "Progressive"],
      ]);
    });

    it("gives an instant no duration", () => {
      expect(under(classify(["Astronomy"]), "Temporality")).toStrictEqual([
        ["Temporality", "Perfective"],
      ]);
    });

    it("files a span under the unit of its duration, beneath Progressive", () => {
      const paths = classify(["Astronomy"], LATER);

      expect(paths).toContainEqual(["Temporality", "Progressive", "Days"]);
    });

    it("falls back to a root named for an unmapped raw tag", () => {
      expect(classify(["moon phase"])).toContainEqual(["moon phase"]);
    });

    it("drops the raw tags every event carries", () => {
      const roots = classify(["Astronomy", "Astrology"]).map(([root]) => root);

      expect(roots).not.toContain("Astronomy");
      expect(roots).not.toContain("Astrology");
    });

    it("files a simple aspect by its class and name, under Aspect", () => {
      const paths = classify([
        "Astronomy",
        "Astrology",
        "Simple Aspect",
        "Major Aspect",
        "Mars",
        "Venus",
        "Conjunct",
      ]);

      expect(under(paths, "Aspect")).toStrictEqual([
        ["Aspect", "Harmonic", "Harmonic 1"],
        ["Aspect", "Nature", "Neutral"],
        ["Aspect", "Simple", "Major", "Conjunct"],
      ]);
      expect(under(paths, "Body")).toStrictEqual([
        ["Body", "Planet", "Inner", "Personal", "Mars"],
        ["Body", "Planet", "Inner", "Personal", "Venus"],
      ]);
    });

    it("nests a compound aspect pattern under its class, with its focal body", () => {
      const paths = classify([
        "Compound Aspect",
        "Triple Aspect",
        "T Square",
        "Moon",
        "Lilith",
        "Mercury",
        "Mercury Focal",
      ]);

      expect(under(paths, "Aspect")).toStrictEqual([
        ["Aspect", "Compound", "Focal Body", "Mercury Focal"],
        ["Aspect", "Compound", "Triple", "T Square"],
        ["Aspect", "Harmonic", "Harmonic 4"],
        ["Aspect", "Nature", "Hard"],
      ]);
    });

    it("files a stellium by its number of bodies", () => {
      expect(
        under(
          classify(["Compound Aspect", "Stellium", "4 Body", "Sun"]),
          "Aspect",
        ),
      ).toContainEqual(["Aspect", "Compound", "Stellium", "4 Body"]);
    });

    it("tags a body's sign beside the body, in separate roots", () => {
      const paths = classify(["Ingress", "Mars", "Aries"]);

      expect(under(paths, "Body")).toStrictEqual([
        ["Body", "Planet", "Inner", "Personal", "Mars"],
      ]);
      expect(under(paths, "Sign")).toContainEqual(["Sign", "Zodiac", "Aries"]);
    });

    it.each([
      ["Aries", "Fire", "Cardinal", "Positive"],
      ["Taurus", "Earth", "Fixed", "Negative"],
      ["Gemini", "Air", "Mutable", "Positive"],
      ["Cancer", "Water", "Cardinal", "Negative"],
    ])(
      "implies %s's element, modality and polarity in the zodiac",
      (sign, element, modality, polarity) => {
        const paths = under(classify(["Ingress", "Sun", sign]), "Sign");

        expect(paths).toContainEqual(["Sign", "Zodiac", sign]);
        expect(paths).toContainEqual(["Sign", "Zodiac", "Element", element]);
        expect(paths).toContainEqual(["Sign", "Zodiac", "Modality", modality]);
        expect(paths).toContainEqual(["Sign", "Zodiac", "Polarity", polarity]);
      },
    );

    it.each([
      ["Sun", "Luminary"],
      ["Mercury", "Planet", "Inner", "Personal"],
      ["Saturn", "Planet", "Inner", "Social"],
      ["Pluto", "Planet", "Outer"],
      ["Chiron", "Asteroid"],
      ["North Lunar Node", "Point"],
      ["Lunar Apogee", "Point"],
    ])("classes %s as a %s body", (body, ...bodyClass) => {
      expect(under(classify(["Ingress", body, "Leo"]), "Body")).toStrictEqual([
        ["Body", ...bodyClass, body],
      ]);
    });

    it.each([
      ["Conjunct", "Neutral", "Harmonic 1"],
      ["Opposite", "Hard", "Harmonic 2"],
      ["Trine", "Soft", "Harmonic 3"],
      ["Square", "Hard", "Harmonic 4"],
      ["Quincunx", "Neutral", "Harmonic 12"],
      ["Septile", "Neutral", "Harmonic 7"],
    ])("gives a %s its %s nature and its %s", (aspect, nature, harmonic) => {
      const paths = classify(["Simple Aspect", "Sun", "Moon", aspect]);

      expect(under(paths, "Aspect")).toContainEqual([
        "Aspect",
        "Nature",
        nature,
      ]);
      expect(harmonics(paths)).toStrictEqual([
        ["Aspect", "Harmonic", harmonic],
      ]);
    });

    it.each([
      [["Triple Aspect", "T Square"], "Hard", "Harmonic 4"],
      [["Triple Aspect", "Grand Trine"], "Soft", "Harmonic 3"],
      [["Triple Aspect", "Yod"], "Neutral", "Harmonic 12"],
      [["Quadruple Aspect", "Kite"], "Soft", "Harmonic 6"],
      [["Stellium", "5 Body"], "Neutral", "Harmonic 1"],
    ])(
      "gives the pattern %j its %s nature and its %s",
      (tags, nature, harmonic) => {
        const paths = classify(["Compound Aspect", ...tags, "Sun", "Moon"]);

        expect(under(paths, "Aspect")).toContainEqual([
          "Aspect",
          "Nature",
          nature,
        ]);
        expect(harmonics(paths)).toStrictEqual([
          ["Aspect", "Harmonic", harmonic],
        ]);
      },
    );

    it("gives every simple aspect a nature and a harmonic", () => {
      const unclassified = aspects
        .map((aspect) => _.startCase(aspect))
        .filter((aspect) => {
          const paths = classify(["Simple Aspect", aspect]);
          return (
            !under(paths, "Aspect").some(([, branch]) => branch === "Nature") ||
            harmonics(paths).length === 0
          );
        });

      expect(unclassified).toStrictEqual([]);
    });

    it.each([
      ["Sun", "Leo", "Domicile"],
      ["Sun", "Aries", "Exaltation"],
      ["Sun", "Aquarius", "Detriment"],
      ["Sun", "Libra", "Fall"],
      ["Sun", "Gemini", "Peregrine"],
      ["Mercury", "Virgo", "Domicile"],
      ["Mercury", "Pisces", "Detriment"],
      ["Saturn", "Aries", "Fall"],
      ["Uranus", "Aquarius", "Domicile"],
      ["Uranus", "Leo", "Detriment"],
      ["Neptune", "Pisces", "Domicile"],
      ["Neptune", "Virgo", "Detriment"],
      ["Pluto", "Scorpio", "Domicile"],
      ["Pluto", "Taurus", "Detriment"],
      ["Pluto", "Aquarius", "Peregrine"],
    ])("gives %s's ingress into %s the %s dignity", (planet, sign, dignity) => {
      expect(under(classify(["Ingress", planet, sign]), "Sign")).toContainEqual(
        ["Sign", "Dignity", dignity],
      );
    });

    it("gives each ingress of a planet one dignity", () => {
      const counts = ["Moon", "Venus", "Mars", "Jupiter", "Neptune"].flatMap(
        (planet) =>
          ["Aries", "Cancer", "Libra", "Capricorn"].map(
            (sign) =>
              under(classify(["Ingress", planet, sign]), "Sign").filter(
                ([, branch]) => branch === "Dignity",
              ).length,
          ),
      );

      expect(new Set(counts)).toStrictEqual(new Set([1]));
    });

    it.each([
      [["Ingress", "Chiron", "Leo"]],
      [["Simple Aspect", "Sun", "Leo"]],
    ])("gives %j no dignity", (tags) => {
      expect(
        under(classify(tags), "Sign").filter(
          ([, branch]) => branch === "Dignity",
        ),
      ).toStrictEqual([]);
    });

    it.each([
      ["Venusian", "Venus", "Western Elongation", "Elongation"],
      ["Venusian", "Venus", "Evening Visibility", "Visibility"],
      ["Mercurian", "Mercury", "Eastern Brightest", "Brightest"],
      ["Mercurian", "Mercury", "Morning Rise", "Rise and set"],
      ["Martian", "Mars", "Morning Widening", "Widening"],
      ["Martian", "Mars", "Evening Closing", "Closing"],
      ["Venusian", "Venus", "Inferior Conjunction", "Conjunction"],
      ["Mercurian", "Mercury", "Superior Conjunction", "Conjunction"],
    ])(
      "files a %s %s event under Planetary Synodic, beneath its shared %s stage",
      (marker, planet, phase, stage) => {
        const paths = classify([
          "Astronomy",
          "Astrology",
          "Planetary Phase",
          marker,
          phase,
        ]);
        const planetary = under(paths, "Planetary");

        expect(planetary).toHaveLength(2);
        expect(planetary).toContainEqual(["Planetary", "Synodic", marker]);
        expect(planetary).toContainEqual([
          "Planetary",
          "Synodic",
          stage,
          phase,
        ]);
        expect(under(paths, "Body")).toStrictEqual([
          ["Body", "Planet", "Inner", "Personal", planet],
        ]);
      },
    );

    it.each([
      ["Solar Opposition", "Opposition"],
      ["Solar Conjunction", "Conjunction"],
    ])("files Mars's %s beneath the shared %s stage", (phase, stage) => {
      const paths = under(
        classify(["Planetary Phase", "Martian", phase]),
        "Planetary",
      );

      expect(paths.toSorted()).toStrictEqual(
        [
          ["Planetary", "Synodic", "Martian"],
          ["Planetary", "Synodic", stage, phase],
        ].toSorted(),
      );
    });

    it("gives Mars only its solar conjunction, never an inner planet's", () => {
      for (const phase of ["Inferior Conjunction", "Superior Conjunction"]) {
        expect(
          under(classify(["Planetary Phase", "Martian", phase]), "Planetary"),
        ).toStrictEqual([["Planetary", "Synodic", "Martian"]]);
      }
    });

    it("tags a decan ingress with the decan it enters", () => {
      const paths = classify([
        "Ingress",
        "Decan",
        "Second Decan",
        "Sun",
        "Leo",
      ]);

      expect(under(paths, "Sign")).toContainEqual([
        "Sign",
        "Transit",
        "Decan",
        "Second Decan",
      ]);
    });

    it.each([
      [["Ingress", "Mars", "Aries"], AT],
      [["Ingress", "Mars", "Aries"], LATER],
    ])(
      "files a whole-sign %j ending at %s under sign_transit_full",
      (tags, end) => {
        expect(under(classify(tags, end), "Sign")).toContainEqual([
          "Sign",
          "Transit",
          "Full",
        ]);
      },
    );

    it.each([
      [
        ["Ingress", "Decan", "Second Decan", "Mars", "Aries"],
        ["Sign", "Transit", "Decan", "Second Decan"],
      ],
      [
        ["Ingress", "Peak", "Before Peak", "Mars", "Aries"],
        ["Sign", "Transit", "Half", "First Half"],
      ],
    ])(
      "files a decan or half stay %j only under %j, never sign_transit_full",
      (tags, path) => {
        const paths = under(classify(tags, LATER), "Sign");

        expect(paths).toContainEqual(path);
        expect(paths).not.toContainEqual(["Sign", "Transit", "Full"]);
      },
    );

    it("files an eclipse by the body eclipsed and its type", () => {
      const paths = under(
        classify(["Eclipse", "Lunar", "Geocentric", "Total"]),
        "Eclipse",
      );

      expect(paths).toStrictEqual([
        ["Eclipse", "Frame", "Geocentric"],
        ["Eclipse", "Lunar", "Total"],
      ]);
    });

    it("files an eclipse span without a type by its body alone", () => {
      expect(
        under(
          classify(["Eclipse", "Solar", "Topocentric Visibility"], LATER),
          "Eclipse",
        ),
      ).toContainEqual(["Eclipse", "Solar"]);
    });

    it.each([
      [["Retrogrades"], ["Planetary", "Direction", "Retrograde"]],
      [["Directs"], ["Planetary", "Direction", "Prograde"]],
      [["Before Peak"], ["Sign", "Transit", "Half", "First Half"]],
      [["After Peak"], ["Sign", "Transit", "Half", "Second Half"]],
      [
        ["Annual Solar Cycle", "Spring"],
        ["Yearly", "Season", "Spring"],
      ],
      [
        ["Twilight", "Civil Dawn"],
        ["Daily", "Twilight", "Civil Dawn"],
      ],
      [
        ["Daily Solar Cycle", "Solar"],
        ["Daily", "Solar"],
      ],
      [
        ["Daily Lunar Cycle", "Lunar"],
        ["Daily", "Lunar"],
      ],
      [
        ["Daily Solar Cycle", "Solar", "Sunrise"],
        ["Daily", "Solar", "Rise"],
      ],
      [
        ["Daily Solar Cycle", "Solar", "Sunset"],
        ["Daily", "Solar", "Set"],
      ],
      [
        ["Daily Solar Cycle", "Solar", "Solar Zenith"],
        ["Daily", "Solar", "Zenith"],
      ],
      [
        ["Daily Solar Cycle", "Solar", "Solar Nadir"],
        ["Daily", "Solar", "Nadir"],
      ],
      [
        ["Daily Lunar Cycle", "Lunar", "Moonrise"],
        ["Daily", "Lunar", "Rise"],
      ],
      [
        ["Daily Lunar Cycle", "Lunar", "Moonset"],
        ["Daily", "Lunar", "Set"],
      ],
      [
        ["Daily Lunar Cycle", "Lunar", "Lunar Zenith"],
        ["Daily", "Lunar", "Zenith"],
      ],
      [
        ["Daily Lunar Cycle", "Lunar", "Lunar Nadir"],
        ["Daily", "Lunar", "Nadir"],
      ],
      [
        ["Lunar Apsides", "Lunar", "Apogee"],
        ["Lunar", "Apsides", "Apogee"],
      ],
      [
        ["Lunar Apsides", "Lunar", "Advancing"],
        ["Lunar", "Apsides", "Advancing"],
      ],
      [
        ["Lunar Apsides", "Lunar", "Retreating"],
        ["Lunar", "Apsides", "Retreating"],
      ],
      [
        ["Daily Lunar Cycle", "Lunar", "Moon Up"],
        ["Daily", "Lunar", "Moon Up"],
      ],
      [
        ["Daily Lunar Cycle", "Lunar", "Moon Down"],
        ["Daily", "Lunar", "Moon Down"],
      ],
      [
        ["Annual Solar Cycle", "Solar", "Post-Beltane", "Spring"],
        ["Yearly", "Interval", "Post-Beltane"],
      ],
      [
        ["Annual Solar Cycle", "Solar", "Pre-Vernal Equinox", "Winter"],
        ["Yearly", "Interval", "Pre-Vernal Equinox"],
      ],
      [
        ["Annual Solar Cycle", "Solar", "Post-Beltane", "Spring"],
        ["Yearly", "Season", "Spring"],
      ],
      [
        ["Annual Solar Cycle", "Solar", "Beltane to Litha", "Spring"],
        ["Yearly", "Wheel", "Beltane to Litha"],
      ],
      [
        ["Annual Solar Cycle", "Solar", "Darker"],
        ["Yearly", "Light", "Darker"],
      ],
      [
        ["Planetary Phase", "Venusian", "Evening Widening"],
        ["Planetary", "Synodic", "Widening", "Evening Widening"],
      ],
      [
        ["Planetary Phase", "Mercurian", "Morning Closing"],
        ["Planetary", "Synodic", "Closing", "Morning Closing"],
      ],
      [
        ["Annual Solar Cycle", "Solar", "Perihelion"],
        ["Yearly", "Helios", "Perihelion"],
      ],
      [
        ["Monthly Lunar Cycle", "Lunar", "Waxing Gibbous"],
        ["Lunar", "Phase", "Waxing Gibbous"],
      ],
    ])("files %j as %j", (tags, path) => {
      expect(under(classify(tags), path[0] ?? "")).toContainEqual(path);
    });

    it.each([
      [["Retrogrades", "Mars"], LATER, "Planetary"],
      [["Twilight", "Night"], AT, "Daily"],
    ])(
      "keeps the sphere of %j in its root, with no Domain tag",
      (tags, end, root) => {
        const roots = classify(tags, end).map(([first]) => first);

        expect(roots).toContain(root);
        expect(roots).not.toContain("Domain");
      },
    );

    it.each([
      [AT, ["Temporality", "Perfective"]],
      [LATER, ["Temporality", "Progressive", "Days"]],
    ])("tags an event ending at %s as %j", (end, temporality) => {
      expect(
        under(classify(["Twilight", "Night"], end), "Temporality"),
      ).toStrictEqual([temporality]);
    });

    it.each([
      [["Compound Aspect", "Kite", "Perfective"], "Aspect", "Exact"],
      [
        ["Eclipse", "Solar", "Annular", "Geocentric", "Beginning"],
        "Eclipse",
        "Beginning",
      ],
      [
        ["Eclipse", "Lunar", "Total", "Geocentric", "Maximum"],
        "Eclipse",
        "Maximum",
      ],
    ])("puts %j under the %s phase %s", (tags, root, phase) => {
      expect(under(classify(tags), root)).toContainEqual([
        root,
        "Phase",
        phase,
      ]);
    });

    it.each([
      [["Annual Solar Cycle", "Solar", "Beltane"], "Spring"],
      [["Annual Solar Cycle", "Solar", "Winter Solstice"], "Winter"],
    ])("tags %j with the %s season", (tags, season) => {
      expect(under(classify(tags), "Yearly")).toContainEqual([
        "Yearly",
        "Season",
        season,
      ]);
    });

    it("files a point of the solar cycle by its kind", () => {
      expect(
        under(
          classify(["Annual Solar Cycle", "Solar", "Vernal Equinox"]),
          "Yearly",
        ),
      ).toContainEqual(["Yearly", "Quarters", "Equinox", "Vernal Equinox"]);
    });

    it("files daylight and night under Solar, not under Twilight, which a twilight span keeps, and drops the morning and evening", () => {
      expect(
        under(classify(["Twilight", "Daylight"], LATER), "Daily"),
      ).toStrictEqual([["Daily", "Solar", "Daylight"]]);
      expect(
        under(
          classify(["Twilight", "Astronomical Twilight", "Morning"], LATER),
          "Daily",
        ),
      ).toStrictEqual([["Daily", "Twilight", "Astronomical Twilight"]]);
    });

    it("files an aspect's forming and dissolving instants under their phase", () => {
      for (const phase of ["Forming", "Dissolving"]) {
        expect(
          classify(["Simple Aspect", "Major Aspect", "Sun", "Moon", phase]),
        ).toContainEqual(["Aspect", "Phase", phase]);
      }
    });

    it("files a station under the direction the planet turns to", () => {
      expect(classify(["Direction", "Retrograde", "Mars"])).toStrictEqual([
        ["Body", "Planet", "Inner", "Personal", "Mars"],
        ["Planetary", "Direction", "Station", "Retrograde"],
        ["Temporality", "Perfective"],
      ]);
      expect(classify(["Direction", "Direct", "Mars"])).toContainEqual([
        "Planetary",
        "Direction",
        "Station",
        "Prograde",
      ]);
    });

    it("files a boundary moment under perfective_boundary, not under Perfective alone", () => {
      expect(classify(["Ingress", "Boundary", "Moon"])).toContainEqual([
        "Temporality",
        "Perfective",
        "Boundary",
      ]);
      expect(classify(["Ingress", "Boundary", "Moon"])).not.toContainEqual([
        "Temporality",
        "Perfective",
      ]);
    });

    it("keeps only the deepest node of each branch, each once", () => {
      const paths = classify(["Twilight", "Night", "Night", "Twilight"]);

      expect(paths).toStrictEqual([
        ["Daily", "Solar", "Night"],
        ["Temporality", "Perfective"],
      ]);
    });
  });

  describe("tagNodeKey", () => {
    it("tells a root from a child of the same name", () => {
      expect(subject.tagNodeKey(null, "Mars")).not.toBe(
        subject.tagNodeKey("parent", "Mars"),
      );
    });

    it("tells apart children of different parents", () => {
      expect(subject.tagNodeKey("planet", "Mars")).not.toBe(
        subject.tagNodeKey("sign", "Mars"),
      );
    });
  });

  describe("tagPathKey", () => {
    it("tells apart paths whose names join alike", () => {
      expect(subject.tagPathKey(["Sign", "Sign"])).not.toBe(
        subject.tagPathKey(["Sign Sign"]),
      );
    });
  });

  describe("tagRank", () => {
    it.each([
      [["Sign"], 1],
      [["Aspect"], 3],
      [["Yearly"], 7],
      [["Temporality"], 9],
      [["Sign", "Transit"], 1],
      [["Sign", "Transit", "Full"], 1],
      [["Sign", "Transit", "Decan"], 2],
      [["Sign", "Zodiac"], 2],
      [["Temporality", "Progressive", "Centuries"], 8],
      [["Sign", "Zodiac", "Aries"], 1],
      [["Sign", "Zodiac", "Pisces"], 12],
      [["Body", "Luminary", "Moon"], 2],
      [["Daily", "Solar", "Nadir"], 4],
    ])("places %j at %i among its siblings", (path, rank) => {
      expect(subject.tagRank(path)).toBe(rank);
    });

    it("ranks the synodic stages in cycle order directly beneath planetary_synodic", () => {
      const stages = [
        "Conjunction",
        "Rise and set",
        "Visibility",
        "Widening",
        "Elongation",
        "Brightest",
        "Opposition",
        "Closing",
      ];
      const ranks = stages.map((stage) =>
        subject.tagRank(["Planetary", "Synodic", stage]),
      );

      expect(ranks[0]).toBeGreaterThan(0);
      expect(ranks).toStrictEqual(
        ranks.toSorted((first, second) => first - second),
      );
      expect(new Set(ranks).size).toBe(stages.length);
    });

    it("ranks exactly the synodic markers and stages the detectors emit", () => {
      const synodicChildren = subject
        .knownTagPaths()
        .filter(
          (path) =>
            path.length === 3 &&
            path[0] === "Planetary" &&
            path[1] === "Synodic",
        )
        .map((path) => path[2]);

      expect(synodicChildren.toSorted()).toStrictEqual(
        subject.childRanks["planetary_synodic"]?.toSorted(),
      );
    });

    it("lists every known taxonomy path, every compound pattern included, without never-emitted tags", () => {
      const paths = subject.knownTagPaths();
      const keys = new Set(paths.map((path) => subject.tagKey(path)));

      expect(keys).toContain("aspect_compound_stellium_12-body");
      expect(keys).toContain("eclipse_solar_hybrid");
      expect(keys).toContain("eclipse_lunar_penumbral");
      expect(keys).toContain("sign_transit_full");
      expect(keys).toContain("temporality_progressive_centuries");
      expect(keys).toContain("body_point_north-lunar-node");
      expect(keys).not.toContain("body_point_south-lunar-node");
      expect(keys).not.toContain("body_point_lunar-perigee");
      expect(keys).toContain("aspect_compound_triple_hammer");
      expect(keys).toContain("aspect_compound_quadruple_boomerang");
      expect(keys).toContain("aspect_compound_quadruple_butterfly");
      expect(keys).toContain("aspect_compound_quadruple_cradle");
      expect(keys).toContain("aspect_compound_quadruple_hourglass");
      expect(keys).toContain("aspect_compound_quadruple_mystic-rectangle");
      expect(keys).toContain(
        "planetary_synodic_conjunction_inferior-conjunction",
      );
      expect(keys).toContain(
        "planetary_synodic_conjunction_superior-conjunction",
      );
      expect(keys).toContain("planetary_synodic_conjunction_solar-conjunction");
    });

    it("gives a node its parent's list does not name 0", () => {
      expect(subject.tagRank(["Aspect", "Harmonic", "Harmonic 4"])).toBe(0);
      expect(subject.tagRank(["Unknown"])).toBe(0);
    });

    it("gives an empty path 0", () => {
      expect(subject.tagRank([])).toBe(0);
    });
  });

  describe("tagKey", () => {
    it("slugs a tag with one parent along its path, joined with underscores", () => {
      expect(subject.tagKey(["Temporality", "Progressive", "Minutes"])).toBe(
        "temporality_progressive_minutes",
      );
    });

    it("takes the shortest path of a tag under several parents, whichever declares it", () => {
      expect(subject.tagKey(["Sign", "Zodiac", "Aries"])).toBe(
        "sign_zodiac_aries",
      );
      expect(subject.tagKey(["Sign", "Zodiac", "Element", "Fire"])).toBe(
        "sign_zodiac_element_fire",
      );
      expect(
        subject.tagKey(["Body", "Planet", "Inner", "Personal", "Venus"]),
      ).toBe("body_planet_venus");
    });

    it("breaks a tie between equally short paths by their text", () => {
      expect(
        subject.tagKey(["Aspect", "Compound", "Triple", "Grand Trine"]),
      ).toBe("aspect_compound_triple_grand-trine");
      expect(subject.tagKey(["Aspect", "Simple", "Major", "Conjunct"])).toBe(
        "aspect_harmonic_harmonic-1_conjunct",
      );
    });
  });

  describe("asteroid tag groups", () => {
    it("keeps the primary path of each asteroid, so existing keys hold", () => {
      expect(subject.tagKey(["Body", "Asteroid", "Ceres"])).toBe(
        "body_asteroid_ceres",
      );
      expect(subject.tagKey(["Body", "Asteroid", "Eris"])).toBe(
        "body_asteroid_eris",
      );
    });

    it("gives each asteroid its orbital group as an extra parent", () => {
      expect(
        tagParentsService.otherParents(["Body", "Asteroid", "Ceres"]),
      ).toContainEqual(["Body", "Asteroid", "Main Belt"]);
      expect(
        tagParentsService.otherParents(["Body", "Asteroid", "Eris"]),
      ).toContainEqual(["Body", "Asteroid", "Trans-Neptunian"]);
      expect(
        tagParentsService.otherParents(["Body", "Asteroid", "Pholus"]),
      ).toContainEqual(["Body", "Asteroid", "Centaur"]);
    });
  });
  describe("point tag groups", () => {
    const subject = buildTagPathsService();
    const points = POINT_NAMES;

    it("classifies all 62 points beneath body_point", () => {
      expect(points).toHaveLength(62);
      expect(
        bodies.filter((body) => BODY_CLASS_BY_BODY[body][0] === "Point"),
      ).toHaveLength(62);
    });

    it("keeps the primary path of each point, so existing keys hold", () => {
      expect(subject.tagKey(["Body", "Point", "Lilith"])).toBe(
        "body_point_lilith",
      );
      expect(subject.tagKey(["Body", "Point", "North Lunar Node"])).toBe(
        "body_point_north-lunar-node",
      );
      expect(subject.tagKey(["Body", "Point", "Pluto Empty Focus"])).toBe(
        "body_point_pluto-empty-focus",
      );

      for (const point of points) {
        expect(tagMapService.bodyPaths(point)).toStrictEqual([
          [
            "Body",
            "Point",
            new EphemerisConstantsService().bodyDisplayName(point),
          ],
        ]);
      }
    });

    it("gives each point its subgroup as an extra parent", () => {
      for (const point of points) {
        expect(
          tagParentsService.otherParents([
            "Body",
            "Point",
            new EphemerisConstantsService().bodyDisplayName(point),
          ]),
        ).toContainEqual(["Body", "Point", POINT_SUBGROUP_BY_POINT[point]]);
      }
    });

    it.each([
      ["lilith", "Lunar"],
      ["south lunar node", "Lunar"],
      ["interpolated lunar perigee", "Lunar"],
      ["earth aphelion", "Solar Apsis"],
      ["venus south node", "Planetary Node"],
      ["neptune aphelion", "Planetary Apsis"],
      ["mars empty focus", "Planetary Focus"],
      ["crab nebula", "Deep Sky"],
    ] as const)("places %s under %s", (point, subgroup) => {
      expect(POINT_SUBGROUP_BY_POINT[point]).toBe(subgroup);
    });

    it("lists the six subgroups and every point in the rank tables", () => {
      expect(subject.childRanks["body_point"]).toStrictEqual(
        expect.arrayContaining([
          "Lunar",
          "Solar Apsis",
          "Planetary Node",
          "Planetary Apsis",
          "Planetary Focus",
          "Deep Sky",
          ...points.map((point) =>
            new EphemerisConstantsService().bodyDisplayName(point),
          ),
        ]),
      );
      expect(subject.childRanks["body_point_planetary-node"]).toHaveLength(16);
      expect(subject.childRanks["body_point_planetary-apsis"]).toHaveLength(16);
      expect(subject.childRanks["body_point_planetary-focus"]).toHaveLength(8);
      expect(subject.childRanks["body_point_deep-sky"]).toHaveLength(12);
      expect(subject.childRanks["body_point_solar-apsis"]).toHaveLength(2);
      expect(subject.childRanks["body_point_lunar"]).toHaveLength(8);
    });
  });
});
