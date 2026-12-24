import { describe, expect, it } from "vitest";

import {
  buildExtraCalls,
  parseGroupPath,
} from "./calendar-group-extras.utilities";

/** A wave with no level to count. */
const NO_COUNTS = { answers: [], calls: [], slots: [] };

describe("calendar group extras utilities", () => {
  describe(parseGroupPath, () => {
    it("parses empty, single, Other, and nested group ids into open-group steps", () => {
      expect(parseGroupPath("")).toStrictEqual([]);
      expect(parseGroupPath("/0:body_mars")).toStrictEqual([
        { key: "body_mars" },
      ]);
      expect(parseGroupPath("/0:")).toStrictEqual([{ key: null }]);
      expect(
        parseGroupPath("/0:simple-aspect_conjunct/1:body_mars"),
      ).toStrictEqual([
        { key: "simple-aspect_conjunct" },
        { key: "body_mars" },
      ]);
      expect(parseGroupPath("/0:/1:")).toStrictEqual([
        { key: null },
        { key: null },
      ]);
    });
  });

  describe(buildExtraCalls, () => {
    it("queues no further call for a level that asks for no day or span counts", () => {
      const result = buildExtraCalls(
        {
          extras: { metrics: ["events"] },
          levels: [
            {
              nodes: [],
              page: { count: 1, limit: 100, page: 1, total: 0 },
              parent: "",
            },
          ],
        },
        NO_COUNTS,
      );

      expect(result.calls).toStrictEqual([]);
      expect(result.countSlots).toHaveLength(1);
    });
  });
});
