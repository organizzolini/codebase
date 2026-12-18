import { describe, expect, it } from "vitest";

import { describeParts, groupDescriptions } from "./define-coinages.utilities";

import type { PartRow } from "../../compose-coinages.types";

describe("define coinages utilities", () => {
  describe(describeParts, () => {
    it("writes affixes with their hyphens and joins a root's glosses and an affix's definition", () => {
      expect.hasAssertions();

      const part = (overrides: Partial<PartRow>): PartRow => ({
        coinageId: "a",
        definition: null,
        form: "x",
        glosses: [],
        kind: "root",
        ...overrides,
      });

      expect(
        describeParts([
          part({ definition: "not", form: "un", kind: "prefix" }),
          part({ form: "fair", glosses: ["just", "light-skinned"] }),
          part({ definition: "one who", form: "er", kind: "suffix" }),
        ]),
      ).toBe("un- (not) + fair (just; light-skinned) + -er (one who)");
    });

    it("leaves a part with no definition and no gloss as its label", () => {
      expect.hasAssertions();

      const bare = (kind: PartRow["kind"], form: string): PartRow => ({
        coinageId: "a",
        definition: null,
        form,
        glosses: [],
        kind,
      });

      expect(
        describeParts([
          bare("circumfix", "en"),
          bare("infix", "ma"),
          bare("interfix", "o"),
          bare("root", "zz"),
        ]),
      ).toBe("en-… + -ma- + -o- + zz");
    });
  });

  describe(groupDescriptions, () => {
    it("describes each coinage from its own parts, in the order given", () => {
      expect.hasAssertions();

      const rows: PartRow[] = [
        {
          coinageId: "b",
          definition: null,
          form: "kind",
          glosses: [],
          kind: "root",
        },
        {
          coinageId: "a",
          definition: null,
          form: "fair",
          glosses: [],
          kind: "root",
        },
      ];

      expect(
        groupDescriptions(
          [
            { form: "unfair", id: "a" },
            { form: "unkind", id: "b" },
          ],
          rows,
        ),
      ).toStrictEqual([
        {
          coinageId: "a",
          description: "fair",
          form: "unfair",
          rootForms: ["fair"],
        },
        {
          coinageId: "b",
          description: "kind",
          form: "unkind",
          rootForms: ["kind"],
        },
      ]);
    });
  });
});
