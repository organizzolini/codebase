import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { TagMapService } from "../tag-map/tag-map.service";

import { TagParentsService } from "./tag-parents.service";

describe(TagParentsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagParentsService, {
      providers: [EphemerisConstantsService, TagMapService],
    });

    expect(instance).toBeInstanceOf(TagParentsService);
  });

  const subject = new TagParentsService(
    new TagMapService(new EphemerisConstantsService()),
  );

  it("names a tag's parents besides the one its path runs through", () => {
    expect(
      subject.otherParents(["Aspect", "Simple", "Major", "Square"]),
    ).toStrictEqual([
      ["Aspect", "Nature", "Hard"],
      ["Aspect", "Harmonic", "Harmonic 4"],
    ]);
    expect(subject.otherParents(["Sign", "Zodiac", "Aries"])).toStrictEqual([
      ["Sign", "Zodiac", "Element", "Fire"],
      ["Sign", "Zodiac", "Modality", "Cardinal"],
      ["Sign", "Zodiac", "Polarity", "Positive"],
    ]);
  });

  it("names none for a tag with one parent", () => {
    expect(subject.otherParents(["Aspect", "Simple"])).toStrictEqual([]);
  });

  it("lists every other parent there is", () => {
    expect(subject.allOtherParents()).toContainEqual([
      "Body",
      "Planet",
      "Polarity",
      "Benefic",
    ]);
  });
});
