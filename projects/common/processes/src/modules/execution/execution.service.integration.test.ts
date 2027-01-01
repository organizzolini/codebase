import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../testing/mocks";

import { ExecutionService } from "./execution.service";

import type { Command } from "./execution.types";
import type * as Testing from "@codebase/testing";

vi.mock("node:child_process", async (importOriginal) => {
  const { mockChildProcess } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockChildProcess(await importOriginal());
});

const node = (script: string): Command => [process.execPath, "-e", script];

describe(ExecutionService, () => {
  let service: ExecutionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ExecutionService));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("runs a real process in a real directory and captures what it prints", async () => {
    expect.hasAssertions();

    const cwd = createTemporaryDirectory("workspace", TEMPORARY_ROOT);

    fs.writeFileSync(path.join(cwd, "note.txt"), "from disk");

    const script =
      "process.stdout.write(require('fs').readFileSync('note.txt','utf8'))";
    const result = await service.executeAsync(
      [process.execPath, "-e", script],
      { cwd },
    );

    expect(result).toStrictEqual({
      status: 0,
      stderr: "",
      stdout: "from disk",
      timedOut: false,
    });
  });

  describe("a signal", () => {
    it("describes death by a signal", async () => {
      expect.hasAssertions();

      const result = await service.executeAsync(
        node("process.kill(process.pid,'SIGKILL')"),
      );

      expect(result.failure).toStrictEqual({
        message: "terminated by signal SIGKILL",
        signal: "SIGKILL",
      });
    });

    it("describes nothing when there was no signal", async () => {
      expect.hasAssertions();

      const result = await service.executeAsync(node("1"));

      expect(result.failure).toBeUndefined();
    });
  });

  describe("a failure while setting up", () => {
    // Spies, as a real directory cannot make the file open throw a chosen value.
    const refuse = (thrown: unknown): void => {
      vi.spyOn(fs, "openSync").mockImplementationOnce(() => {
        throw thrown;
      });
    };

    it("describes an error by its system code and message", async () => {
      expect.hasAssertions();

      refuse(Object.assign(new Error("bad"), { code: "EINVAL" }));

      const result = await service.executeAsync(node("1"), {
        output: { file: "out" },
      });

      expect(result.failure).toStrictEqual({ code: "EINVAL", message: "bad" });
    });

    it("leaves the code out when the error has none", async () => {
      expect.hasAssertions();

      refuse(new Error("boom"));

      const result = await service.executeAsync(node("1"), {
        output: { file: "out" },
      });

      expect(result.failure).toStrictEqual({ message: "boom" });
    });

    it("describes a value that is not an error as text", async () => {
      expect.hasAssertions();

      refuse("refused");

      const result = await service.executeAsync(node("1"), {
        output: { file: "out" },
      });

      expect(result.failure).toStrictEqual({ message: "refused" });
    });
  });

  describe("the standard streams", () => {
    // Spies on spawn, as the wiring of the streams is not visible from outside the child.
    const lastStdio = (): unknown => vi.mocked(spawn).mock.lastCall?.[2]?.stdio;

    it("pipes both outputs and inherits input when it tees", async () => {
      expect.hasAssertions();

      await service.executeAsync(node("1"), { output: "tee" });

      expect(lastStdio()).toStrictEqual(["inherit", "pipe", "pipe"]);
    });

    it("ignores input when it only captures", async () => {
      expect.hasAssertions();

      await service.executeAsync(node("1"));

      expect(lastStdio()).toStrictEqual(["ignore", "pipe", "pipe"]);
    });
  });

  describe("a group of its own", () => {
    const listExits = (): ReturnType<typeof process.listeners<"exit">> =>
      process.listeners("exit");

    it("ends with this process, along with what it started", async () => {
      expect.hasAssertions();

      const before = listExits();
      // The shell's child holds the output open until it ends too.
      const running = service.executeAsync(["sh", "-c", "sleep 60; true"], {
        group: true,
      });
      const added = listExits().filter((item) => !before.includes(item));
      for (const listener of added) listener(0);
      const result = await running;

      expect(added).toHaveLength(1);
      expect(result.failure).toMatchObject({ signal: "SIGKILL" });
      expect(listExits()).toStrictEqual(before);
      // By then nothing is left to end.
      expect(() => {
        added[0]?.(0);
      }).not.toThrow();
    });

    it("is not asked for by default, nor guarded when nothing started", async () => {
      expect.hasAssertions();

      const before = listExits();
      const running = [
        service.executeAsync(node("1")),
        service.executeAsync(["processes-missing-executable"], { group: true }),
      ];

      expect(listExits()).toStrictEqual(before);

      await Promise.all(running);
    });
  });

  describe("a real process", () => {
    it("names why a command that is not installed never ran", () => {
      expect.hasAssertions();

      const result = service.execute(["processes-missing-executable"]);

      expect(result.status).toBe(1);
      expect(service.stderrOf(result)).toMatch(/^spawnSync .*ENOENT$/v);
    });

    it("writes a binary output to its file byte for byte", () => {
      expect.hasAssertions();

      const file = path.join(
        createTemporaryDirectory("workspace", TEMPORARY_ROOT),
        "output.bin",
      );
      const result = service.execute(
        node(
          "process.stdout.write(Buffer.from([0, 255, 128, 10])); process.stderr.write('warned'); process.exit(2)",
        ),
        { output: { file } },
      );

      expect(result).toMatchObject({ status: 2, stderr: "warned", stdout: "" });
      expect([...fs.readFileSync(file)]).toStrictEqual([0, 255, 128, 10]);
    });

    it("closes standard input at once for a captured command", () => {
      expect.hasAssertions();

      const result = service.execute(
        node("process.stdin.pipe(process.stdout)"),
      );

      expect(result).toMatchObject({ status: 0, stderr: "", stdout: "" });
    });
  });
});
