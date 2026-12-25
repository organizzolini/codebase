import { describe, expect, it } from "vitest";

import {
  assertAnyStored,
  describeError,
  selectRange,
} from "./ingestion-run.utilities";

describe("ingestion run utilities", () => {
  describe(describeError, () => {
    it("keeps an error's stack, which names its message", () => {
      const error = new Error("boom");

      expect(describeError(error)).toBe(error.stack);
      expect(describeError(error)).toContain("Error: boom\n    at ");
    });

    it("keeps the message of an error without a stack", () => {
      expect(
        describeError(Object.assign(new Error("boom"), { stack: "" })),
      ).toBe("boom");
    });

    it("keeps a thrown value that is no error", () => {
      expect(describeError("boom")).toBe("boom");
    });

    it("follows the causes of an error to the last one", () => {
      const reason = new Error("getaddrinfo ENOTFOUND host");
      const middle = new Error("connect failed", { cause: reason });
      const error = new TypeError("fetch failed", { cause: middle });

      expect(describeError(error)).toBe(
        `${error.stack}\nCaused by: ${middle.stack}\nCaused by: ${reason.stack}`,
      );
    });

    it("names each address an aggregate of them failed on", () => {
      const first = new Error("connect ECONNREFUSED 127.0.0.1:443");
      const second = new Error("connect ENETUNREACH ::1:443");
      const aggregate = new AggregateError(
        [first, second],
        "no address answered",
      );

      expect(
        describeError(new TypeError("fetch failed", { cause: aggregate })),
      ).toContain(
        `Caused by: ${aggregate.stack}\nCaused by: ${first.stack}\nCaused by: ${second.stack}`,
      );
    });

    it("stops at a cause already described", () => {
      const first = new Error("first");
      const second = new Error("second", { cause: first });
      first.cause = second;

      expect(describeError(first)).toBe(
        `${first.stack}\nCaused by: ${second.stack}`,
      );
    });

    it("leaves out what is not an error, which may hold anything", () => {
      const error = Object.assign(
        new Error("boom", { cause: { password: "secret" } }),
        { parameters: ["<html>"] },
      );

      expect(describeError(error)).toBe(error.stack);
    });
  });

  describe(selectRange, () => {
    it.each([
      [{}, ["B", "a", "c"]],
      [{ start: "a" }, ["a", "c"]],
      [{ end: "a" }, ["B", "a"]],
      [{ end: "a", start: "a" }, ["a"]],
      [{ end: "b", start: "C" }, ["a"]],
      [{ end: "a", start: "c" }, []],
    ])("selects the range %o in byte order", (range, expected) => {
      expect(selectRange(["c", "a", "B"], (path) => path, range)).toStrictEqual(
        expected,
      );
    });

    it("keeps items of one position in the order given", () => {
      const items = [
        { id: 1, path: "b" },
        { id: 2, path: "a" },
        { id: 3, path: "b" },
      ];

      expect(
        selectRange(items, (item) => item.path, {}).map(({ id }) => id),
      ).toStrictEqual([2, 1, 3]);
    });
  });

  describe(assertAnyStored, () => {
    it.each([[[]], [[false, true]]])(
      "passes a run of outcomes %o",
      (outcomes) => {
        expect(() => {
          assertAnyStored("perseus", outcomes);
        }).not.toThrow();
      },
    );

    it("fails a run that stored nothing", () => {
      expect(() => {
        assertAnyStored("perseus", [false, false]);
      }).toThrow("Every fetch failed (2), so nothing of perseus was stored");
    });
  });
});
