import { describe, expect, it } from "vitest";

import { keepLevel, sanitizeLevels } from "./groupable.utilities";

const BLOCKED = new Set(["header"]);

describe("groupable", () => {
  describe(keepLevel, () => {
    it("drops a level whose parent or root is blocked", () => {
      expect(
        keepLevel({ field: "tag:root", parent: "header" }, BLOCKED),
      ).toBeUndefined();
      expect(keepLevel({ field: "tag:header" }, BLOCKED)).toBeUndefined();
      expect(keepLevel(null, BLOCKED)).toBeUndefined();
    });

    it("drops a blocked tag from a level's picks, and the level when none is left", () => {
      expect(
        keepLevel({ field: "tag:root", tags: ["header", "leaf"] }, BLOCKED),
      ).toStrictEqual({ field: "tag:root", tags: ["leaf"] });
      expect(
        keepLevel({ field: "tag:root", tags: ["header"] }, BLOCKED),
      ).toBeUndefined();
    });

    it("keeps a level that names no blocked tag, and a calendar field", () => {
      const level = { field: "tag:root", parent: "leaf" };

      expect(keepLevel(level, BLOCKED)).toBe(level);
      expect(keepLevel({ field: "day" }, BLOCKED)).toStrictEqual({
        field: "day",
      });
    });
  });

  describe(sanitizeLevels, () => {
    it("drops the levels that name a blocked tag and keeps the others in order", () => {
      expect(
        sanitizeLevels(
          [
            { field: "day" },
            { field: "tag:root", parent: "header" },
            { field: "tag:root" },
          ],
          BLOCKED,
        ),
      ).toStrictEqual([{ field: "day" }, { field: "tag:root" }]);
    });

    it("passes none, or nothing blocked, through", () => {
      expect(sanitizeLevels(null, BLOCKED)).toBeNull();
      expect(sanitizeLevels(undefined, BLOCKED)).toBeUndefined();
      expect(sanitizeLevels([{ field: "day" }], new Set())).toStrictEqual([
        { field: "day" },
      ]);
    });
  });

  describe("optional parts", () => {
    it("keeps a level's depth and parent when they are set", () => {
      expect(
        keepLevel(
          { depth: 2, field: "tag:root", parent: "leaf", tags: ["leaf"] },
          BLOCKED,
        ),
      ).toStrictEqual({
        depth: 2,
        field: "tag:root",
        parent: "leaf",
        tags: ["leaf"],
      });
    });
  });
});
