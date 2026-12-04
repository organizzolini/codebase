import _ from "lodash";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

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
    [["Ingress", "Mars", "Aries"], AT],
    [["Ingress", "Mars", "Aries"], LATER],
  ])(
    "files a whole-sign %j ending at %s under Sign / Transit / Full",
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
    "files a decan or half stay %j only under %j, never Sign / Transit / Full",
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
      ["Planetary Phase", "Venusian", "Evening Widening"],
      ["Planetary", "Synodic", "Venusian", "Evening Widening"],
    ],
    [
      ["Planetary Phase", "Mercurian", "Morning Closing"],
      ["Planetary", "Synodic Stage", "Mercury", "Closing"],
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
    expect(under(classify(tags), root)).toContainEqual([root, "Phase", phase]);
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

  it("keeps only the deepest node of each branch, each once", () => {
    const paths = classify(["Twilight", "Night", "Night", "Twilight"]);

    expect(paths).toStrictEqual([
      ["Daily", "Solar", "Night"],
      ["Temporality", "Perfective"],
    ]);
  });
});
