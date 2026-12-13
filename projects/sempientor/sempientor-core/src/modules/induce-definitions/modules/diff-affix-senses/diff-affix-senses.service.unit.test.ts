import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DiffAffixSensesService } from "./diff-affix-senses.service";

import type { AffixDiff } from "./diff-affix-senses.types";

/** Diffs one affix whose induced definitions and dictionary glosses are given. */
async function diffOne(
  definitions: readonly string[],
  glosses: readonly string[],
): Promise<AffixDiff> {
  const dataSource = createMock<DataSource>();

  dataSource.query
    .mockResolvedValueOnce(
      definitions.map((definition, position) => ({
        definition,
        form: "un",
        kind: "prefix",
        morphemeId: "affix",
        position,
      })),
    )
    .mockResolvedValueOnce(
      glosses.map((gloss) => ({ gloss, morphemeId: "affix" })),
    );

  const { affixes } = await new DiffAffixSensesService(
    dataSource,
  ).diffAffixSenses();
  const [affix] = affixes;

  if (affix === undefined) {
    throw new Error("The affix was not reported.");
  }

  return affix;
}

describe(DiffAffixSensesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DiffAffixSensesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(DiffAffixSensesService);
  });

  describe("agreement", () => {
    it("is the shared share of all content words", async () => {
      const partial = await diffOne(
        ["reverses an action"],
        ["inverse of an action"],
      );
      const whole = await diffOne(["not"], ["not"]);

      expect(partial.matches[0]?.score).toBe(1 / 3);
      expect(whole.matches[0]?.score).toBe(1);
    });

    it("ignores case, repeats, stop words, short words and digits", async () => {
      const affix = await diffOne(
        ["The Inverse of 1 action, INVERSE"],
        ["inverse action"],
      );

      expect(affix.matches[0]?.score).toBe(1);
    });

    it("is zero when either text has no content words", async () => {
      const stopped = await diffOne(["of"], ["of"]);
      const empty = await diffOne(["not"], [""]);

      expect(stopped.matches).toStrictEqual([]);
      expect(empty.matches).toStrictEqual([]);
    });
  });

  describe("matching", () => {
    it("pairs the strongest agreement first and uses each side once", async () => {
      const affix = await diffOne(
        ["removes a thing", "removes a thing entirely"],
        ["removes a thing entirely", "unrelated words"],
      );

      expect(affix.matches).toStrictEqual([
        {
          dictionaryGloss: "removes a thing entirely",
          inducedDefinition: "removes a thing entirely",
          inducedPosition: 1,
          score: 1,
        },
      ]);
      expect(affix.unmatchedInduced).toStrictEqual([
        { definition: "removes a thing", position: 0 },
      ]);
      expect(affix.unmatchedDictionary).toStrictEqual(["unrelated words"]);
    });

    it("breaks equal scores toward the earlier induced sense and gloss", async () => {
      const affix = await diffOne(
        ["makes small", "makes small"],
        ["makes small", "makes small"],
      );

      expect(
        affix.matches.map(({ inducedPosition }) => inducedPosition),
      ).toStrictEqual([0, 1]);
    });

    it("leaves pairs under the threshold unmatched on both sides", async () => {
      const affix = await diffOne(
        ["alpha beta gamma delta epsilon"],
        ["alpha zeta theta kappa lambda"],
      );

      expect(affix.matches).toStrictEqual([]);
      expect(affix.unmatchedInduced).toHaveLength(1);
      expect(affix.unmatchedDictionary).toHaveLength(1);
    });
  });
});
