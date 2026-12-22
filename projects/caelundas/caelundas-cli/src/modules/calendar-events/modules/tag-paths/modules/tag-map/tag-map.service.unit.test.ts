import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import { COMPOUND_ASPECT, SIMPLE_ASPECT } from "./tag-map.constants";
import { TagMapService } from "./tag-map.service";

describe(TagMapService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagMapService, {
      providers: [EphemerisConstantsService],
    });

    expect(instance).toBeInstanceOf(TagMapService);
  });

  const subject = new TagMapService(new EphemerisConstantsService());

  it("maps a raw tag with one meaning to its nodes", () => {
    expect(subject.sharedTagMap).toMatchObject({
      Aries: [
        ["Sign", "Zodiac", "Aries"],
        ["Sign", "Zodiac", "Element", "Fire"],
        ["Sign", "Zodiac", "Modality", "Cardinal"],
        ["Sign", "Zodiac", "Polarity", "Positive"],
      ],
      Astronomy: [],
      "Sun Focal": [["Aspect", "Compound", "Focal Body", "Sun Focal"]],
    });
  });

  it("merges an aspect's class, nature and harmonic", () => {
    expect(subject.contextTagMaps["Simple Aspect"]?.["Square"]).toStrictEqual([
      ["Aspect", "Simple", "Major", "Square"],
      ["Aspect", "Nature", "Hard"],
      ["Aspect", "Harmonic", "Harmonic 4"],
    ]);
  });

  it("gives a raw tag the meaning of its event kind", () => {
    expect(subject.contextTagMaps["Direction"]?.["Retrograde"]).toStrictEqual([
      ["Planetary", "Direction", "Station", "Retrograde"],
    ]);
    expect(subject.contextTagMaps["Lunar Apsides"]?.["Apogee"]).toStrictEqual([
      ["Lunar", "Apsides", "Apogee"],
    ]);
    expect(subject.contextTagMaps["Martian"]?.["Martian"]).toStrictEqual([
      ["Planetary", "Synodic", "Martian"],
      ...subject.bodyPaths("mars"),
    ]);
  });

  it("drops the word Aspect from a class's node", () => {
    expect(subject.classPath(SIMPLE_ASPECT, "Major Aspect")).toStrictEqual([
      "Aspect",
      "Simple",
      "Major",
    ]);
    expect(subject.classPath(COMPOUND_ASPECT, "Stellium")).toStrictEqual([
      "Aspect",
      "Compound",
      "Stellium",
    ]);
  });
});
