import { spawn } from "node:child_process";
import fs from "node:fs";

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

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

  describe("a signal", () => {
    it("describes death by a signal", async () => {
      expect.hasAssertions();

      const result = await service.executeAsync(
        node("process.kill(process.pid,'SIGKILL')"),
      );

      expect(result.failure).toStrictEqual({
        message: "terminated by signal SIGKILL",
      });
    });

    it("describes nothing when there was no signal", async () => {
      expect.hasAssertions();

      const result = await service.executeAsync(node("1"));

      expect(result.failure).toBeUndefined();
    });
  });

  describe("a failure while setting up", () => {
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
});
