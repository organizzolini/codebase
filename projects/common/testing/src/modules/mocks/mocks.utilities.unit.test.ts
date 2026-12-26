import { execFileSync, spawnSync } from "node:child_process";

import { describe, expect, it, vi } from "vitest";

import {
  createTemporaryDirectory,
  useTemporaryDirectory,
} from "../temporary-directory/temporary-directory.utilities";

import { DEFAULT_TEST_DATE, promptsMock } from "./mocks.constants";
import {
  answerPrompts,
  mockChildProcess,
  mockDates,
  mockExecFile,
  mockPartially,
  processFailure,
  stubFetch,
} from "./mocks.utilities";

import type * as TemporaryDirectory from "../temporary-directory/temporary-directory.utilities";
import type { ExecFileParameters } from "./mocks.types";
import type * as ChildProcess from "node:child_process";

// 🧪 Tests

vi.mock("node:child_process", async (importOriginal) => {
  const mocks = await import("./mocks.utilities");

  return mocks.mockChildProcess(await importOriginal<typeof ChildProcess>());
});

vi.mock(
  import("../temporary-directory/temporary-directory.utilities"),
  async (importOriginal) => {
    const mocks = await import("./mocks.utilities");

    return mocks.mockPartially(
      await importOriginal<typeof TemporaryDirectory>(),
      { createTemporaryDirectory: () => "/replaced" },
    );
  },
);

/** The text a fetched response carries. */
async function textOf(response: Promise<Response>): Promise<string> {
  const resolved = await response;

  return resolved.text();
}

describe("mocks", () => {
  describe(mockChildProcess, () => {
    it("runs the real process until a test stages a result", () => {
      const script = "process.stdout.write('ran')";

      expect(execFileSync("node", ["--eval", script]).toString()).toBe("ran");
      expect(vi.mocked(execFileSync)).toHaveBeenCalledWith("node", [
        "--eval",
        script,
      ]);
    });

    it("lets a test stage what a process returns", () => {
      vi.mocked(spawnSync).mockReturnValueOnce({
        output: [],
        pid: 1,
        signal: null,
        status: 7,
        stderr: Buffer.from(""),
        stdout: Buffer.from("staged"),
      });

      const result = spawnSync("anything");

      expect(result.status).toBe(7);
      expect(result.stdout.toString()).toBe("staged");
    });
  });

  describe(mockExecFile, () => {
    it("exits as the decide callback says, starting nothing", async () => {
      const seen: unknown[] = [];
      const fake = mockExecFile(
        await vi.importActual<typeof ChildProcess>("node:child_process"),
        (start) => {
          seen.push(start);
          return { stderr: "err", stdout: "out" };
        },
      );
      const callback = vi.fn<ExecFileParameters[3]>();

      fake.execFile("tool", ["--x"], { env: { A: "1" } }, callback);

      expect(seen).toStrictEqual([
        { args: ["--x"], environment: { A: "1" }, file: "tool" },
      ]);
      expect(callback).toHaveBeenCalledWith(null, "out", "err");
    });

    it("exits silently with success when decide returns nothing", async () => {
      const fake = mockExecFile(
        await vi.importActual<typeof ChildProcess>("node:child_process"),
        () => undefined,
      );
      const callback = vi.fn<ExecFileParameters[3]>();

      fake.execFile("tool", [], {}, callback);

      expect(callback).toHaveBeenCalledWith(null, "", "");
    });
  });

  describe(processFailure, () => {
    it("builds an exec error carrying the code and message", () => {
      expect(processFailure(2, "boom")).toMatchObject({
        code: 2,
        message: "boom",
      });
      expect(processFailure("ENOENT").message).toBe("Command failed");
    });
  });

  describe(mockPartially, () => {
    it("replaces only the members it is given, keeping the rest real", () => {
      expect(createTemporaryDirectory("ignored")).toBe("/replaced");
      expect(useTemporaryDirectory).toBeTypeOf("function");
      expect(vi.isMockFunction(useTemporaryDirectory)).toBe(false);
    });
  });

  describe(stubFetch, () => {
    const realFetch = globalThis.fetch;

    it("answers each request with the next queued response, then rejects with the next error", async () => {
      const fetchMock = stubFetch(
        new Response("first"),
        new Response("second", { status: 404 }),
        new TypeError("offline"),
      );

      await expect(textOf(fetch("https://example.com/1"))).resolves.toBe(
        "first",
      );
      await expect(fetch("https://example.com/2")).resolves.toHaveProperty(
        "status",
        404,
      );
      await expect(fetch("https://example.com/3")).rejects.toThrow("offline");
      expect(fetchMock).toHaveBeenCalledTimes(3);
      expect(fetchMock).toHaveBeenNthCalledWith(1, "https://example.com/1");
    });

    it("restores the real fetch once the test finishes", () => {
      expect(globalThis.fetch).toBe(realFetch);
    });
  });

  describe(answerPrompts, () => {
    it("answers each prompt in turn", async () => {
      answerPrompts({ name: "Ovid" }, { confirmed: true });

      await expect(promptsMock({ name: "name" })).resolves.toStrictEqual({
        name: "Ovid",
      });
      await expect(promptsMock({ name: "confirmed" })).resolves.toStrictEqual({
        confirmed: true,
      });
    });

    it("leaves an answer queued while its test runs", async () => {
      answerPrompts({ unused: true });

      await expect(promptsMock({ name: "unused" })).resolves.toStrictEqual({
        unused: true,
      });

      answerPrompts({ dropped: true });
    });

    it("starts each test with no answers queued, answering as a cancelled prompt does", async () => {
      await expect(promptsMock({ name: "next" })).resolves.toStrictEqual({});
    });
  });

  describe(mockDates, () => {
    describe("with no date", () => {
      mockDates();

      it("fixes the clock at the default test date", () => {
        expect(new Date()).toStrictEqual(DEFAULT_TEST_DATE);
        expect(Date.now()).toBe(DEFAULT_TEST_DATE.getTime());
      });

      it("fakes timers, so time moves only when advanced", () => {
        vi.advanceTimersByTime(1000);

        expect(Date.now()).toBe(DEFAULT_TEST_DATE.getTime() + 1000);
      });
    });

    describe("with a date", () => {
      const date = new Date("2000-01-01T00:00:00Z");

      mockDates(date);

      it("fixes the clock at that date", () => {
        expect(new Date()).toStrictEqual(date);
      });
    });

    it("leaves real timers in place outside the suites that fix the clock", () => {
      expect(vi.isFakeTimers()).toBe(false);
    });
  });
});
