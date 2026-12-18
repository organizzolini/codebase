import { describe, expect, it, vi } from "vitest";

import { buildExtraCalls, settle } from "./use-open-group-loader.utilities";

import type { GroupPageRead } from "../../events-api.types";
import type { Mock } from "vitest";

describe("use open group loader utilities", () => {
  describe(buildExtraCalls, () => {
    const levels: GroupPageRead[] = [
      {
        nodes: [
          {
            count: 2,
            events: null,
            hasChildren: false,
            id: "/0:aspect",
            key: "aspect",
            label: "Aspect",
            level: 0,
          },
          {
            count: 1,
            events: null,
            hasChildren: false,
            id: "/0:body_planet_mars",
            key: "body_planet_mars",
            label: "Mars",
            level: 0,
          },
          {
            count: 1,
            events: null,
            hasChildren: false,
            id: "/0:hidden_non_groupable",
            key: "hidden_non_groupable",
            label: "Hidden",
            level: 0,
          },
        ],
        page: { count: 1, limit: 100, page: 1, total: 3 },
        parent: "",
      },
    ];

    it("queues zero preview calls when extras.previews is omitted (Totals)", () => {
      const result = buildExtraCalls(
        { current: { grouping: [["aspect"]] }, previous: undefined },
        levels,
        { metrics: ["events"] },
      );

      expect(result.calls).toStrictEqual([]);
      expect(result.previewSlots).toStrictEqual([]);
    });

    it("queues preview calls only for keys listed in extras.previews, skipping leaf and non-groupable tags", () => {
      const result = buildExtraCalls(
        { current: { grouping: [["aspect"]] }, previous: undefined },
        levels,
        { metrics: ["events"], previews: ["aspect"] },
      );

      expect(result.calls).toHaveLength(1);
      expect(result.calls[0]?.grouping).toStrictEqual([["aspect"]]);
      expect(result.previewSlots.map((slot) => slot.node.key)).toStrictEqual([
        "aspect",
      ]);
    });
  });

  describe(settle, () => {
    const outcome = (): {
      clear: Mock;
      fail: Mock;
      key: string;
      parents: string[];
      read: { kind: "events" };
      release: Mock;
    } => ({
      clear: vi.fn(),
      fail: vi.fn(),
      key: "k",
      parents: ["a"],
      read: { kind: "events" },
      release: vi.fn(),
    });

    it("ends the failure its answer covers", async () => {
      const done = outcome();

      settle(Promise.resolve(), done);
      await Promise.resolve();

      expect(done.clear).toHaveBeenCalledExactlyOnceWith("k", ["a"]);
      expect(done.fail).not.toHaveBeenCalled();
    });

    it("lets a failed read be asked again, and notes it under its parents", async () => {
      const done = outcome();
      const error = new Error("failed");

      settle(Promise.reject(error), done);
      await Promise.resolve();
      await Promise.resolve();

      expect(done.release).toHaveBeenCalledExactlyOnceWith();
      expect(done.fail).toHaveBeenCalledExactlyOnceWith(error, ["a"], {
        kind: "events",
      });
    });
  });
});
