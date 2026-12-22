import { describe, expect, it } from "vitest";

import { partnersOf, sequenceOf } from "./number.utilities";

describe("enumerrans-api number", () => {
  describe(sequenceOf, () => {
    it("ends at a missing next term inside the range", () => {
      expect(sequenceOf("aliquot", [12, 16, 1, 0], 100)).toStrictEqual({
        ending: "missing",
        kind: "aliquot",
        terms: [12, 16, 1, 0],
      });
    });

    it("ends past the stored numbers", () => {
      expect(sequenceOf("aliquot", [30, 144], 100).ending).toBe("beyond-range");
    });

    it("ends in a repeat when the last term was seen before", () => {
      expect(sequenceOf("aliquot", [6, 6], 100).ending).toBe("repeat");
      expect(sequenceOf("aliquot", [95, 25, 6, 6], 100).ending).toBe("repeat");
    });

    it("is a lone start when nothing was walked", () => {
      expect(sequenceOf("aliquot", [], 100).terms).toStrictEqual([]);
    });
  });

  describe(partnersOf, () => {
    it("lists the other members of the cycle the sequence returns to", () => {
      expect(
        partnersOf({
          ending: "repeat",
          kind: "aliquot",
          terms: [220, 284, 220],
        }),
      ).toStrictEqual([284]);
      expect(
        partnersOf({
          ending: "repeat",
          kind: "aliquot",
          terms: [12496, 14288, 15472, 14536, 14264, 12496],
        }),
      ).toStrictEqual([14288, 15472, 14536, 14264]);
    });

    it("has none for a perfect number, a number outside the cycle, or a sequence that does not repeat", () => {
      expect(
        partnersOf({ ending: "repeat", kind: "aliquot", terms: [6, 6] }),
      ).toStrictEqual([]);
      expect(
        partnersOf({
          ending: "repeat",
          kind: "aliquot",
          terms: [95, 220, 284, 220],
        }),
      ).toStrictEqual([]);
      expect(
        partnersOf({ ending: "missing", kind: "aliquot", terms: [12, 0] }),
      ).toStrictEqual([]);
    });
  });
});
