import { describe, expect, it } from "vitest";

import {
  commandLine,
  describeError,
  requireSuccess,
  requireVariable,
  stderrOf,
} from "./processes.utilities";

describe("utilities", () => {
  describe(describeError, () => {
    it("returns an error's message", () => {
      expect(describeError(new Error("boom"))).toBe("boom");
    });

    it("returns any other value as text", () => {
      expect(describeError(42)).toBe("42");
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

  describe(stderrOf, () => {
    it("returns what the command wrote", () => {
      expect.hasAssertions();

      expect(stderrOf({ stderr: "api down" })).toBe("api down");
    });

    it("returns the reason a command never ran when it wrote nothing", () => {
      expect.hasAssertions();

      expect(
        stderrOf({
          failure: { code: "ENOENT", message: "spawn npm ENOENT" },
          stderr: "",
        }),
      ).toBe("spawn npm ENOENT");
    });

    it("follows what the command wrote with why it was stopped", () => {
      expect.hasAssertions();

      expect(
        stderrOf({
          failure: { message: "terminated by signal SIGTERM" },
          stderr: "oops\n",
        }),
      ).toBe("oops\nterminated by signal SIGTERM");
    });
  });
});
