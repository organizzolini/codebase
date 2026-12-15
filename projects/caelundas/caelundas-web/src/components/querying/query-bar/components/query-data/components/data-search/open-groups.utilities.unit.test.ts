import { describe, expect, it } from "vitest";

import {
  keepOpenGroups,
  parentOfGroupId,
  pruneOpenChildren,
} from "./open-groups.utilities";

describe("open group ids", () => {
  describe(parentOfGroupId, () => {
    it("names the top level's parent as the empty id", () => {
      expect(parentOfGroupId("/0:Body")).toBe("");
    });

    it("removes only the last level from a nested id", () => {
      expect(parentOfGroupId("/0:Body/1:Sign/2:Aries")).toBe("/0:Body/1:Sign");
    });

    it("reads a No group's empty key the same way", () => {
      expect(parentOfGroupId("/0:Body/1:")).toBe("/0:Body");
    });
  });

  describe(keepOpenGroups, () => {
    it("keeps every top-level id", () => {
      expect(keepOpenGroups(["/0:Body", "/0:Type"])).toStrictEqual([
        "/0:Body",
        "/0:Type",
      ]);
    });

    it("keeps a child whose parent is open", () => {
      expect(keepOpenGroups(["/0:Body", "/0:Body/1:Sign"])).toStrictEqual([
        "/0:Body",
        "/0:Body/1:Sign",
      ]);
    });

    it("drops a child of a closed parent", () => {
      expect(keepOpenGroups(["/0:Type", "/0:Body/1:Sign"])).toStrictEqual([
        "/0:Type",
      ]);
    });

    it("drops a grandchild when its parent is itself dropped", () => {
      expect(keepOpenGroups(["/0:Body/1:Sign/2:Aries"])).toStrictEqual([]);
    });

    it("keeps at most 256 ids, the shallowest first, in the order given", () => {
      const tops = Array.from({ length: 200 }, (_, n) => `/0:top${String(n)}`);
      const deeper = Array.from(
        { length: 100 },
        (_, n) => `/0:top${String(n)}/1:sub`,
      );
      // Deeper ids come first in the link, so their order alone would keep them.
      const kept = keepOpenGroups([...deeper, ...tops]);

      expect(kept).toHaveLength(256);
      expect(tops.every((id) => kept.includes(id))).toBe(true);
      expect(kept.filter((id) => id.includes("/1:"))).toStrictEqual(
        deeper.slice(0, 56),
      );
    });

    it("keeps a child open in a place whose parent is open there, or everywhere", () => {
      const kept = [
        "2026-12-15/0:Body",
        "2026-12-15/0:Body/1:Sign",
        "/0:Type",
        "2026-12-15/0:Type/1:Sign",
        "w2026-12-13/*",
        "!2026-12-15/0:Body/1:Gone",
      ];

      expect(
        keepOpenGroups([...kept, "2026-12-14/0:Body/1:Sign"]),
      ).toStrictEqual(kept);
    });

    it("keeps the order the ids were given in", () => {
      expect(
        keepOpenGroups(["/0:Body/1:Sign", "/0:Type", "/0:Body"]),
      ).toStrictEqual(["/0:Body/1:Sign", "/0:Type", "/0:Body"]);
    });
  });

  describe(pruneOpenChildren, () => {
    it("drops an open id under the parent that its loaded children lack", () => {
      expect(
        pruneOpenChildren(
          ["/0:Body", "/0:Body/1:Sign", "/0:Body/1:Gone"],
          "/0:Body",
          ["/0:Body/1:Sign"],
        ),
      ).toStrictEqual(["/0:Body", "/0:Body/1:Sign"]);
    });

    it("leaves the ids under other parents as they are", () => {
      expect(
        pruneOpenChildren(["/0:Type/1:Gone", "/0:Body/1:Sign"], "/0:Body", []),
      ).toStrictEqual(["/0:Type/1:Gone"]);
    });

    it("drops an id that is absent when the parent is the top level", () => {
      expect(
        pruneOpenChildren(["/0:Body", "/0:Gone"], "", ["/0:Body"]),
      ).toStrictEqual(["/0:Body"]);
    });
  });
});
