import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  expectedCounts,
  letterHarness,
} from "../../../../../../../../../../../testing/letters";
import { LETTER_ORIENTATION_NAMES } from "../../../../letter.constants";
import { HanziLetterAttributesService } from "../../hanzi-letter-attributes.service";

import { AoHanziLetterAttributesService } from "./ao-hanzi-letter-attributes.service";

import type { LetterOrientationFixture } from "../../../../../../../../../../../testing/letters";

/** One isolated Code per orientation of the 凹 (hanzi ao). */
const ORIENTATIONS: readonly LetterOrientationFixture[] = [
  {
    fixture: "05x03y65650ca9c0a3390",
    names: ["Southeast", "Southwest", "NortheastHalf", "NorthwestHalf"],
  },
  {
    fixture: "04x04y6350c690ca50a390",
    names: [
      "SoutheastQuarter",
      "SouthwestQuarter",
      "NortheastThreeQuarter",
      "NorthwestThreeQuarter",
    ],
  },
  {
    fixture: "05x03y63350c65c0a9a90",
    names: ["SoutheastHalf", "SouthwestHalf", "Northeast", "Northwest"],
  },
  {
    fixture: "04x04y6350a5c069c0a390",
    names: [
      "SoutheastThreeQuarter",
      "SouthwestThreeQuarter",
      "NortheastQuarter",
      "NorthwestQuarter",
    ],
  },
];

describe(AoHanziLetterAttributesService, () => {
  const letter = letterHarness(AoHanziLetterAttributesService);

  beforeAll(async () => {
    await letter.compile();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      AoHanziLetterAttributesService,
      {
        mocks: [HanziLetterAttributesService],
      },
    );

    expect(instance).toBeInstanceOf(AoHanziLetterAttributesService);
  });

  it("keys all sixteen orientations", () => {
    expect(letter.keys()).toStrictEqual(
      LETTER_ORIENTATION_NAMES.map((name) => `ao${name}HanziCount`),
    );
  });

  it("draws every orientation name in exactly one fixture", () => {
    expect(ORIENTATIONS.flatMap(({ names }) => names).toSorted()).toStrictEqual(
      LETTER_ORIENTATION_NAMES.toSorted(),
    );
  });

  it.each(ORIENTATIONS)(
    "counts $fixture once under each of $names and under no other name",
    ({ fixture, names }) => {
      expect(letter.counts(fixture)).toStrictEqual(expectedCounts(names));
    },
  );

  it.each(ORIENTATIONS)(
    "sizes the window of each of $names to the ink of $fixture",
    ({ fixture, names }) => {
      expect(letter.windows(names)).toStrictEqual(
        names.map(() => letter.inkedWindow(fixture)),
      );
    },
  );
});
