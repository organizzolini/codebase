import _ from "lodash";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { aspects } from "../../../caelundas/caelundas.constants";
import { TagsService } from "../../tags.service";

import { TagClassifierService } from "./tag-classifier.service";

import type { TagPath } from "../../tags.types";

const AT = "2026-03-20T12:00:00Z";
const LATER = "2026-03-21T12:00:00Z";

let service: TagClassifierService;

/** The paths an event with these raw tags is classified under. */
function classify(tags: string[], end = AT): TagPath[] {
  return service.classifyEvent({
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

describe(TagClassifierService, () => {
  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(TagClassifierService, {
      providers: [TagsService],
    }));
  });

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
    [131_039, "Months"],
    [131_040, "Quarters"],
    [525_599, "Quarters"],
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
      expect(paths).toContainEqual(["Sign", "Element", element]);
      expect(paths).toContainEqual(["Sign", "Modality", modality]);
      expect(paths).toContainEqual(["Sign", "Polarity", polarity]);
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

    expect(under(paths, "Aspect")).toContainEqual(["Aspect", "Nature", nature]);
    expect(harmonics(paths)).toStrictEqual([["Aspect", "Harmonic", harmonic]]);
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
  ])("gives %s's ingress into %s the %s dignity", (planet, sign, dignity) => {
    expect(under(classify(["Ingress", planet, sign]), "Sign")).toContainEqual([
      "Sign",
      "Dignity",
      dignity,
    ]);
  });

  it("gives each ingress of a traditional planet one dignity", () => {
    const counts = ["Moon", "Venus", "Mars", "Jupiter"].flatMap((planet) =>
      ["Aries", "Cancer", "Libra", "Capricorn"].map(
        (sign) =>
          under(classify(["Ingress", planet, sign]), "Sign").filter(
            ([, branch]) => branch === "Dignity",
          ).length,
      ),
    );

    expect(new Set(counts)).toStrictEqual(new Set([1]));
  });

  it.each([[["Ingress", "Uranus", "Leo"]], [["Simple Aspect", "Sun", "Leo"]]])(
    "gives %j no dignity",
    (tags) => {
      expect(
        under(classify(tags), "Sign").filter(
          ([, branch]) => branch === "Dignity",
        ),
      ).toStrictEqual([]);
    },
  );

  it.each([
    ["Venusian", "Venus", "Western Elongation", "Elongation"],
    ["Venusian", "Venus", "Inferior Conjunction", "Conjunction"],
    ["Mercurian", "Mercury", "Eastern Brightest", "Brightest"],
    ["Mercurian", "Mercury", "Morning Rise", "Rise and set"],
    ["Martian", "Mars", "Morning Widening", "Widening"],
    ["Martian", "Mars", "Evening Closing", "Closing"],
  ])(
    "files a %s %s event under Planetary Synodic, with its planet and the %s stage",
    (marker, planet, phase, stage) => {
      const paths = classify([
        "Astronomy",
        "Astrology",
        "Planetary Phase",
        marker,
        phase,
      ]);

      expect(under(paths, "Planetary")).toStrictEqual([
        ["Planetary", "Synodic", marker, phase],
        ["Planetary", "Synodic Stage", planet, stage],
      ]);
      expect(under(paths, "Body")).toStrictEqual([
        ["Body", "Planet", "Inner", "Personal", planet],
      ]);
    },
  );

  it("files Mars's opposition under the Opposition stage, its leaf named for the planet", () => {
    const paths = classify(["Planetary Phase", "Martian", "Opposition"]);

    expect(under(paths, "Planetary")).toStrictEqual([
      ["Planetary", "Synodic", "Martian", "Martian Opposition"],
      ["Planetary", "Synodic Stage", "Mars", "Opposition"],
    ]);
  });

  it("keeps a planetary phase named like a lunar phase out of the Moon's", () => {
    const paths = classify(["Planetary Phase", "Venusian", "Full"]);

    expect(under(paths, "Lunar")).toStrictEqual([]);
    expect(under(paths, "Planetary")).toContainEqual([
      "Planetary",
      "Synodic Stage",
      "Venus",
      "Conjunction",
    ]);
  });

  it("tags a decan ingress with the decan it enters", () => {
    const paths = classify(["Ingress", "Decan", "Second Decan", "Sun", "Leo"]);

    expect(under(paths, "Sign")).toContainEqual([
      "Sign",
      "Transit",
      "Decan",
      "Second Decan",
    ]);
  });
});
