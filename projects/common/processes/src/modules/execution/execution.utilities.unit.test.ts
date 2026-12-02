import { describe, expect, it } from "vitest";

import {
  commandLine,
  describeError,
  describeFailure,
  describeThrown,
  requireSuccess,
  requireVariable,
} from "./execution.utilities";

describe("utilities", () => {
  describe(describeError, () => {
    it("returns an error's message", () => {
      expect(describeError(new Error("boom"))).toBe("boom");
    });

    it("returns any other value as text", () => {
      expect(describeError(42)).toBe("42");
    });
  });

  describe(describeFailure, () => {
    it("names a system error by its code and message", () => {
      const error = Object.assign(new Error("spawn x ENOENT"), {
        code: "ENOENT",
      });

      expect(describeFailure(error)).toStrictEqual({
        code: "ENOENT",
        message: "spawn x ENOENT",
      });
    });

    it("leaves the code out when the error has none", () => {
      expect(describeFailure(new Error("boom"))).toStrictEqual({
        message: "boom",
      });
    });
  });

  describe(describeThrown, () => {
    it("describes an error by its system code and message", () => {
      const error = Object.assign(new Error("bad"), { code: "EINVAL" });

      expect(describeThrown(error)).toStrictEqual({
        code: "EINVAL",
        message: "bad",
      });
    });

    it("describes a value that is not an error as text", () => {
      expect(describeThrown("refused")).toStrictEqual({ message: "refused" });
    });
  });

  describe(commandLine, () => {
    it("joins the executable and arguments with spaces", () => {
      expect(commandLine(["git", "status", "-s"])).toBe("git status -s");
    });
  });

  describe(requireSuccess, () => {
    const result = { status: 0, stderr: "", stdout: "out", timedOut: false };

    it("returns the output of a success", () => {
      expect(requireSuccess(result, "a")).toBe("out");
    });

    it("throws without detail when nothing was printed", () => {
      expect(() => requireSuccess({ ...result, status: 4 }, "a b")).toThrow(
        new Error("❌ a b exited 4"),
      );
    });

    it("falls back to the failure message", () => {
      expect(() =>
        requireSuccess(
          { ...result, failure: { message: "spawn x ENOENT" }, status: 1 },
          "x",
        ),
      ).toThrow(new Error("❌ x exited 1: spawn x ENOENT"));
    });
  });

  describe(requireVariable, () => {
    it("returns a set value", () => {
      expect(requireVariable("A", "b")).toBe("b");
    });

    it.each([undefined, ""])("fails naming a variable that is %j", (value) => {
      expect(() => requireVariable("A", value)).toThrow(
        new Error("❌ A is unset"),
      );
    });
  });
});
