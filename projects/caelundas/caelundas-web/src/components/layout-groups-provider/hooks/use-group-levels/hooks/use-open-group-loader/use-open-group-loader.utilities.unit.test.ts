import { describe, expect, it, vi } from "vitest";

import { settle } from "./use-open-group-loader.utilities";

import type { Mock } from "vitest";

describe("use open group loader utilities", () => {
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
