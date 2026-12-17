import { describe, expect, it, vi } from "vitest";

import { MAXIMUM_EVENT_READS } from "../../../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.constants";

import { queueRead, settle } from "./use-open-group-loader.utilities";

import type { Gate } from "./use-open-group-loader.types";
import type { Mock } from "vitest";

describe("use open group loader utilities", () => {
  describe(queueRead, () => {
    it("runs a read at once while fewer than the most are running, and frees its slot", async () => {
      const gate: Gate = { active: 0, waiting: [] };

      await expect(
        queueRead(gate, vi.fn().mockResolvedValue("read")),
      ).resolves.toBe("read");

      expect(gate.active).toBe(0);
    });

    it("holds a read past the most until one running ends", async () => {
      const gate: Gate = { active: MAXIMUM_EVENT_READS, waiting: [] };
      const read = vi.fn().mockResolvedValue("late");
      const waiting = queueRead(gate, read);

      await Promise.resolve();

      expect(read).not.toHaveBeenCalled();
      expect(gate.waiting).toHaveLength(1);

      gate.waiting.shift()?.();

      await expect(waiting).resolves.toBe("late");
      expect(gate.active).toBe(MAXIMUM_EVENT_READS - 1);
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
