import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  captureExitCode,
  captureOutput,
  captureStandardOutput,
  expectProcessExitOne,
  mockProcessExit,
  mockStandardInputTerminal,
  overrideEnvironment,
} from "./capture.utilities";

// 🧪 Tests

/** Writes nothing to a stream, resolving once the stream has really flushed it. */
async function flushed(stream: NodeJS.WriteStream): Promise<void> {
  await new Promise<void>((resolve) => {
    stream.write("", () => {
      resolve();
    });
  });
}

const PRESENT = "CODEBASE_TESTING_PRESENT";
const ABSENT = "CODEBASE_TESTING_ABSENT";

describe("capture", () => {
  describe(captureOutput, () => {
    it("collects what is written to standard output and standard error, apart", () => {
      const output = captureOutput();

      process.stdout.write("first ");
      process.stdout.write(Buffer.from("second"));
      process.stderr.write("problem\n");

      expect(output.stdout()).toBe("first second");
      expect(output.stderr()).toBe("problem\n");
    });

    it("starts empty and reports every write as accepted", () => {
      const output = captureOutput();

      expect(output.stdout()).toBe("");
      expect(output.stderr()).toBe("");
      expect(process.stdout.write("swallowed")).toBe(true);
    });

    it("hands both streams back once the test finishes, so writes reach them again", async () => {
      await expect(flushed(process.stdout)).resolves.toBeUndefined();
      await expect(flushed(process.stderr)).resolves.toBeUndefined();
    });
  });

  describe(captureStandardOutput, () => {
    it("returns what the action wrote to standard output, then hands the stream back", async () => {
      const write = process.stdout.write;
      const output = await captureStandardOutput(async () => {
        process.stdout.write("first ");
        process.stdout.write(Buffer.from("second"));
        await Promise.resolve();
      });

      expect(output).toBe("first second");
      expect(process.stdout.write).toBe(write);
    });

    it("hands the stream back when the action fails, and lets the error through", async () => {
      const write = process.stdout.write;

      await expect(
        captureStandardOutput(async () => {
          await Promise.resolve();
          throw new Error("boom");
        }),
      ).rejects.toThrow("boom");

      expect(process.stdout.write).toBe(write);
    });
  });

  describe(captureExitCode, () => {
    const realExitCode = process.exitCode;

    it("clears the exit code for the test, then reads the one the code under test set", () => {
      process.exitCode = 3;

      const exitCode = captureExitCode();

      expect(exitCode()).toBeUndefined();

      process.exitCode = 2;

      expect(exitCode()).toBe(2);
    });

    it("restores the exit code from before the capture once the test finishes", () => {
      expect(process.exitCode).toBe(3);

      process.exitCode = realExitCode;
    });
  });

  describe(mockProcessExit, () => {
    it("makes process.exit throw an error carrying the code", () => {
      mockProcessExit();

      expect(() => process.exit(2)).toThrow("process.exit:2");
      expect(() => process.exit()).toThrow("process.exit:0");
    });

    it("returns the spy, so a test can assert the calls", () => {
      const exitSpy = mockProcessExit();

      expect(() => process.exit(1)).toThrow("process.exit:1");
      expect(exitSpy).toHaveBeenCalledWith(1);
    });
  });

  describe(mockStandardInputTerminal, () => {
    const original = Object.getOwnPropertyDescriptor(process.stdin, "isTTY");
    const setStandardInputTerminal = mockStandardInputTerminal();

    it.each([true, false])("reads as a terminal: %s", (isTerminal) => {
      setStandardInputTerminal(isTerminal);

      expect(process.stdin.isTTY).toBe(isTerminal);
    });

    it("is back to the original afterwards", () => {
      expect(
        Object.getOwnPropertyDescriptor(process.stdin, "isTTY"),
      ).toStrictEqual(original);
    });
  });

  describe("standard input that already reads as a terminal", () => {
    let setStandardInputTerminal: (isTerminal: boolean) => void;

    beforeAll(() => {
      Object.defineProperty(process.stdin, "isTTY", {
        configurable: true,
        value: true,
        writable: true,
      });
      setStandardInputTerminal = mockStandardInputTerminal();
    });

    afterAll(() => {
      Reflect.deleteProperty(process.stdin, "isTTY");
    });

    it("reads as set for the test", () => {
      setStandardInputTerminal(false);

      expect(process.stdin.isTTY).toBe(false);
    });

    it("reads as it did afterwards", () => {
      expect(process.stdin.isTTY).toBe(true);
    });
  });

  describe(expectProcessExitOne, () => {
    it("passes when the action exits with code 1", async () => {
      await expect(
        expectProcessExitOne(() => process.exit(1)),
      ).resolves.toBeUndefined();
    });

    it("rejects when the action does not exit with code 1", async () => {
      await expect(expectProcessExitOne(() => process.exit(2))).rejects.toThrow(
        "process.exit:2",
      );
    });
  });

  describe(overrideEnvironment, () => {
    process.env[PRESENT] = "original";
    Reflect.deleteProperty(process.env, ABSENT);

    it("sets each variable it is given", () => {
      overrideEnvironment({ [ABSENT]: "added", [PRESENT]: "changed" });

      expect(process.env[PRESENT]).toBe("changed");
      expect(process.env[ABSENT]).toBe("added");
    });

    it("restores every variable once the test finishes, removing ones that were absent", () => {
      expect(process.env[PRESENT]).toBe("original");
      expect(ABSENT in process.env).toBe(false);
    });

    it("removes a variable given as undefined", () => {
      overrideEnvironment({ [PRESENT]: undefined });

      expect(PRESENT in process.env).toBe(false);
    });

    it("brings a removed variable back afterwards", () => {
      expect(process.env[PRESENT]).toBe("original");
    });

    it("restores the value from before the first override when one variable is overridden twice", () => {
      overrideEnvironment({ [PRESENT]: "once" });
      overrideEnvironment({ [PRESENT]: "twice" });

      expect(process.env[PRESENT]).toBe("twice");
    });

    it("is back to the original after a double override", () => {
      expect(process.env[PRESENT]).toBe("original");
    });

    describe("from a beforeEach hook", () => {
      beforeEach(() => {
        overrideEnvironment({ [PRESENT]: "hooked" });
      });

      it("holds through the test", () => {
        expect(process.env[PRESENT]).toBe("hooked");
      });
    });

    it("is restored after a hook's override", () => {
      expect(process.env[PRESENT]).toBe("original");
    });
  });
});
