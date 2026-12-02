import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ExecutionService } from "../execution/execution.service";

import { ProcessSupervisorService } from "./process-supervisor.service";

import type { Command, ExecutionResult } from "../execution/execution.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

const step = (overrides: Partial<ExecutionResult>): ExecutionResult => ({
  status: 0,
  stderr: "",
  stdout: "",
  timedOut: false,
  ...overrides,
});

describe(ProcessSupervisorService, () => {
  let service: ProcessSupervisorService;
  let execution: DeepMocked<ExecutionService>;

  beforeAll(async () => {
    const built = await buildTestingModule(ProcessSupervisorService, {
      mocks: [ExecutionService],
    });

    service = built.instance;
    execution = built.mock(ExecutionService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
    execution.execute.mockReset();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ProcessSupervisorService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(ProcessSupervisorService);
  });

  describe("sequence", () => {
    it("runs every command in order and concatenates their output", () => {
      expect.hasAssertions();

      const commands: Command[] = [["a"], ["b"]];

      execution.execute
        .mockReturnValueOnce(step({ stdout: "one\n" }))
        .mockReturnValueOnce(step({ stderr: "warn", stdout: "two\n" }));

      const result = service.sequence(commands, { cwd: "/work" });

      expect(execution.execute).toHaveBeenNthCalledWith(1, ["a"], {
        cwd: "/work",
      });
      expect(execution.execute).toHaveBeenNthCalledWith(2, ["b"], {
        cwd: "/work",
      });
      expect(result).toStrictEqual({
        status: 0,
        stderr: "warn",
        stdout: "one\ntwo\n",
        timedOut: false,
      });
    });

    it("stops at the first failing command and does not run the rest", () => {
      expect.hasAssertions();

      execution.execute
        .mockReturnValueOnce(step({ stdout: "ok\n" }))
        .mockReturnValueOnce(step({ status: 2, stderr: "boom" }))
        .mockReturnValueOnce(step({ stdout: "never" }));

      const result = service.sequence([["a"], ["b"], ["c"]]);

      expect(execution.execute).toHaveBeenCalledTimes(2);
      expect(result).toStrictEqual({
        status: 2,
        stderr: "boom",
        stdout: "ok\n",
        timedOut: false,
      });
    });

    it("reports why the command that stopped the sequence did not exit", () => {
      expect.hasAssertions();

      const failure = { message: "terminated by signal SIGKILL" };

      execution.execute.mockReturnValueOnce(
        step({ failure, status: 1, timedOut: true }),
      );

      expect(service.sequence([["a"]])).toStrictEqual({
        failure,
        status: 1,
        stderr: "",
        stdout: "",
        timedOut: true,
      });
    });

    it("succeeds with nothing to run", () => {
      expect.hasAssertions();

      expect(service.sequence([])).toStrictEqual({
        status: 0,
        stderr: "",
        stdout: "",
        timedOut: false,
      });
    });
  });

  describe("detach", () => {
    it("hands the command to the execution service to start and keep", () => {
      expect.hasAssertions();

      service.detach(["server", "--port", "1"]);

      expect(execution.startDetached).toHaveBeenCalledWith([
        "server",
        "--port",
        "1",
      ]);
    });
  });

  describe("wait", () => {
    it("resolves once the given seconds have passed", async () => {
      expect.hasAssertions();

      vi.useFakeTimers();

      try {
        const onSettled = vi.fn<() => void>();
        const pending = service.wait(2).then(() => {
          onSettled();
        });

        await vi.advanceTimersByTimeAsync(1999);

        expect(onSettled).not.toHaveBeenCalled();

        await vi.advanceTimersByTimeAsync(1);
        await pending;

        expect(onSettled).toHaveBeenCalledExactlyOnceWith();
      } finally {
        vi.useRealTimers();
      }
    });
  });
});
