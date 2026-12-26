import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import { AttributeMapService } from "./attribute-map.service";

describe(AttributeMapService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AttributeMapService, {
      providers: [EphemerisConstantsService],
    });

    expect(instance).toBeInstanceOf(AttributeMapService);
  });

  const subject = new AttributeMapService(new EphemerisConstantsService());

  it("maps a raw tag with one meaning to its values", () => {
    expect(subject.sharedAttributeMap).toMatchObject({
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
    expect(
      subject.contextAttributeMaps["Simple Aspect"]?.["Square"],
    ).toStrictEqual([
      ["Simple Aspect", "Square"],
      ["Aspect Rank", "Major"],
      ["Aspect Nature", "Hard"],
      ["Harmonic", "Harmonic 4"],
    ]);
  });

  it("gives a raw tag the meaning of its event kind", () => {
    expect(
      subject.contextAttributeMaps["Direction"]?.["Retrograde"],
    ).toStrictEqual([["Station", "Stations Retrograde"]]);
    expect(
      subject.contextAttributeMaps["Lunar Apsides"]?.["Apogee"],
    ).toStrictEqual([["Lunar Apsis", "Apogee"]]);
    expect(subject.contextAttributeMaps["Martian"]?.["Martian"]).toStrictEqual([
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
