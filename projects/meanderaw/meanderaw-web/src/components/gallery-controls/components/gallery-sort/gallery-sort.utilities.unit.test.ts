import { describe, expect, it } from "vitest";

import { FIXTURE_CHARACTERISTICS } from "../../../../../testing/meanders-api";

import { resolveSorts } from "./gallery-sort.utilities";

const CATALOG = FIXTURE_CHARACTERISTICS;

describe("gallery sort", () => {
  describe(resolveSorts, () => {
    it("keeps shape fields and keys in the catalog, once each, in order", () => {
      expect(
        resolveSorts(
          [
            { direction: "desc", field: "isChain" },
            { direction: "asc", field: "rows" },
            { direction: "desc", field: "isChain" },
          ],
          CATALOG,
        ),
      ).toStrictEqual([
        { direction: "desc", field: "isChain" },
        { direction: "asc", field: "rows" },
      ]);
    });

    it("falls back to rows ascending when none is left", () => {
      const rows = [{ direction: "asc", field: "rows" }];

      expect(
        resolveSorts([{ direction: "asc", field: "nope" }], CATALOG),
      ).toStrictEqual(rows);
      expect(resolveSorts(undefined, CATALOG)).toStrictEqual(rows);
    });
  });
});
