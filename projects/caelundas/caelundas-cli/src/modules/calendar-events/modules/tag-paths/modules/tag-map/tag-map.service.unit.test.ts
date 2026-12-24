import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import { TagMapService } from "./tag-map.service";

describe(TagMapService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagMapService, {
      providers: [EphemerisConstantsService],
    });

    expect(instance).toBeInstanceOf(TagMapService);
  });

  const subject = new TagMapService(new EphemerisConstantsService());

  it("maps a raw tag with one meaning to its values", () => {
    expect(subject.sharedTagMap).toMatchObject({
      Aries: [
        ["Sign", "Aries"],
        ["Element", "Fire"],
        ["Modality", "Cardinal"],
        ["Sign Polarity", "Positive"],
      ],
      Astronomy: [],
      "Sun Focal": [["Focal Body", "Sun Focal"]],
    });
  });

  it("gives an aspect its rank, nature and harmonic", () => {
    expect(subject.contextTagMaps["Simple Aspect"]?.["Square"]).toStrictEqual([
      ["Simple Aspect", "Square"],
      ["Aspect Rank", "Major"],
      ["Aspect Nature", "Hard"],
      ["Harmonic", "Harmonic 4"],
    ]);
  });

  it("gives a raw tag the meaning of its event kind", () => {
    expect(subject.contextTagMaps["Direction"]?.["Retrograde"]).toStrictEqual([
      ["Station", "Stations Retrograde"],
    ]);
    expect(subject.contextTagMaps["Lunar Apsides"]?.["Apogee"]).toStrictEqual([
      ["Lunar Apsis", "Apogee"],
    ]);
    expect(subject.contextTagMaps["Martian"]?.["Martian"]).toStrictEqual([
      ["Synodic Cycle", "Martian"],
      ...subject.bodyPaths("mars"),
    ]);
  });

  it.each([
    ["sun", [["Body Type", "Luminary"]]],
    [
      "venus",
      [
        ["Body Type", "Planet"],
        ["Body Class", "Personal"],
        ["Body Polarity", "Benefic"],
      ],
    ],
    [
      "ceres",
      [
        ["Body Type", "Asteroid"],
        ["Body Class", "Main Belt"],
      ],
    ],
    [
      "lilith",
      [
        ["Body Type", "Point"],
        ["Body Class", "Lunar"],
      ],
    ],
  ] as const)("gives %s its type, class and polarity", (body, rest) => {
    expect(subject.bodyPaths(body).slice(1)).toStrictEqual(rest);
  });
});
