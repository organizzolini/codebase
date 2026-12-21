import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  expectedCounts,
  letterHarness,
} from "../../../../../../../../../../../testing/letters";
import { LETTER_ORIENTATION_NAMES } from "../../../../letter.constants";
import { GreekLetterCharacteristicsService } from "../../greek-letter-characteristics.service";

import { OmegaGreekLetterCharacteristicsService } from "./omega-greek-letter-characteristics.service";

import type { LetterOrientationFixture } from "../../../../../../../../../../../testing/letters";

/** Each distinct orientation of Ω as a standalone Code. */
const ORIENTATIONS: readonly LetterOrientationFixture[] = [
  {
    fixture: "05x03y065000cc0029a10",
    names: ["Southeast", "Southwest", "NortheastHalf", "NorthwestHalf"],
  },
  {
    fixture: "04x04y4000a35063908000",
    names: [
      "SoutheastQuarter",
      "SouthwestQuarter",
      "NortheastThreeQuarter",
      "NorthwestThreeQuarter",
    ],
  },
  {
    fixture: "05x03y256100cc000a900",
    names: ["SoutheastHalf", "SouthwestHalf", "Northeast", "Northwest"],
  },
  {
    fixture: "04x04y00406390a3500080",
    names: [
      "SoutheastThreeQuarter",
      "SouthwestThreeQuarter",
      "NortheastQuarter",
      "NorthwestQuarter",
    ],
  },
];

describe(OmegaGreekLetterCharacteristicsService, () => {
  const letter = letterHarness(OmegaGreekLetterCharacteristicsService);

  beforeAll(async () => {
    await letter.compile();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      OmegaGreekLetterCharacteristicsService,
      { mocks: [GreekLetterCharacteristicsService] },
    );

    expect(instance).toBeInstanceOf(OmegaGreekLetterCharacteristicsService);
  });

  it("keys all sixteen orientations", () => {
    expect(letter.keys()).toStrictEqual(
      LETTER_ORIENTATION_NAMES.map((name) => `omega${name}GreekCount`),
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
