import { ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../testing/mocks";

import { ExecutionService } from "./execution.service";

import type { Command, ExecutionResult } from "./execution.types";

const node = (script: string, ...args: string[]): Command => [
  process.execPath,
  "-e",
  script,
  ...args,
];

describe(ExecutionService, () => {
  let service: ExecutionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ExecutionService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ExecutionService);

    expect(instance).toBeInstanceOf(ExecutionService);
  });

  // Every behavior holds for the blocking and the non-blocking form alike.
  const forms: [
    string,
    (c: Command, o?: object) => ExecutionResult | Promise<ExecutionResult>,
  ][] = [
    ["execute", (c, o) => service.execute(c, o)],
    ["executeAsync", async (c, o) => service.executeAsync(c, o)],
  ];

  describe.each(forms)("%s", (_name, run) => {
    it("captures output and the exit status without throwing", async () => {
      expect.hasAssertions();

      const result = await run(
        node("console.log('out');console.error('err');process.exit(3)"),
      );

      expect(result).toStrictEqual({
        status: 3,
        stderr: "err\n",
        stdout: "out\n",
        timedOut: false,
      });
    });

    it("reports a command that never started as status 1 with its code", async () => {
      expect.hasAssertions();

      const result = await run(["processes-missing-executable"]);

      expect(result.status).toBe(1);
      expect(result.failure?.code).toBe("ENOENT");
      expect(result.failure?.message).toMatch(/ENOENT/v);
    });

    it("reports a process killed by a signal as status 1", async () => {
      expect.hasAssertions();

      const result = await run(node("process.kill(process.pid,'SIGKILL')"));

      expect(result.status).toBe(1);
      expect(result.failure?.message).toMatch(/SIGKILL/v);
    });

    it("kills a process past its timeout and says so", async () => {
      expect.hasAssertions();

      const result = await run(node("setTimeout(()=>{},60000)"), {
        timeout: 200,
      });

      expect(result.timedOut).toBe(true);
      expect(result.status).toBe(1);
      expect(result.failure).toBeDefined();
    });

    it("pipes input to standard input", async () => {
      expect.hasAssertions();

      const result = await run(node("process.stdin.pipe(process.stdout)"), {
        input: "hello",
      });

      expect(result.stdout).toBe("hello");
    });

    it("extends the environment by default", async () => {
      expect.hasAssertions();

      const result = await run(
        node("console.log(process.env.PROCESSES_ADDED+process.env.PATH)"),
        { env: { PROCESSES_ADDED: "yes" } },
      );

      expect(result.stdout).toMatch(/^yes.+/v);
    });

    it("replaces the environment when asked", async () => {
      expect.hasAssertions();

      const result = await run(
        node("console.log(process.env.PROCESSES_ADDED+'|'+process.env.PATH)"),
        { env: { PROCESSES_ADDED: "yes" }, replaceEnvironment: true },
      );

      expect(result.stdout).toBe("yes|undefined\n");
    });

    it("runs in the given working directory", async () => {
      expect.hasAssertions();

      const cwd = createTemporaryDirectory("cwd", TEMPORARY_ROOT);
      const result = await run(node("console.log(process.cwd())"), { cwd });

      expect(result.stdout.trim()).toBe(fs.realpathSync(cwd));
    });

    it("writes standard output to a file and keeps standard error", async () => {
      expect.hasAssertions();

      const file = path.join(
        createTemporaryDirectory("file", TEMPORARY_ROOT),
        "out.txt",
      );
      const result = await run(node("console.log('data');console.error('e')"), {
        output: { file },
      });

      expect(fs.readFileSync(file, "utf8")).toBe("data\n");
      expect(result.stdout).toBe("");
      expect(result.stderr).toBe("e\n");
    });

    it("leaves the output to this process when it inherits", async () => {
      expect.hasAssertions();

      const result = await run(node("console.log('x')"), {
        output: "inherit",
      });

      expect(result).toStrictEqual({
        status: 0,
        stderr: "",
        stdout: "",
        timedOut: false,
      });
    });

    it("reports an output file in a missing directory without throwing", async () => {
      expect.hasAssertions();

      const file = path.join(
        createTemporaryDirectory("missing", TEMPORARY_ROOT),
        "absent",
        "out.txt",
      );
      const result = await run(node("console.log('x')"), { output: { file } });

      expect(result.status).toBe(1);
      expect(result.failure?.code).toBe("ENOENT");
    });

    it("reports a command spawn rejects outright without throwing", async () => {
      expect.hasAssertions();

      const result = await run([""]);

      expect(result.status).toBe(1);
      expect(result.failure?.message).toMatch(/\S/v);
    });

    it("reports a plain error from setting up the output file", () => {
      expect.hasAssertions();

      vi.spyOn(fs, "openSync").mockImplementationOnce(() => {
        throw new Error("disk full");
      });

      const result = service.execute(node("1"), { output: { file: "out" } });

      expect(result.failure).toStrictEqual({ message: "disk full" });
    });

    it("reports a value that is not an error from setting up the output file", () => {
      expect.hasAssertions();

      vi.spyOn(fs, "openSync").mockImplementationOnce(() => {
        const thrown: unknown = "disk full";

        throw thrown;
      });

      const result = service.execute(node("1"), { output: { file: "out" } });

      expect(result.failure?.message).toBe("disk full");
    });

    it("reports an invalid working directory without throwing", async () => {
      expect.hasAssertions();

      const result = await run(node("1"), { cwd: "bad\0cwd" });

      expect(result.status).toBe(1);
      expect(result.failure).toBeDefined();
    });

    it("stops a process that prints past the cap", async () => {
      expect.hasAssertions();

      const result = await run(node("console.log('x'.repeat(10000))"), {
        maxBuffer: 100,
      });

      expect(result.status).toBe(1);
      expect(result.failure?.code).toBe("ENOBUFS");
    });

    it("fails a process that exits 0 before the cap stops it", async () => {
      expect.hasAssertions();

      // The process has already gone when the cap is passed, so nothing stops it.
      vi.spyOn(ChildProcess.prototype, "kill").mockReturnValue(false);
      const results: ExecutionResult[] = [];

      for (let attempt = 0; attempt < 20; attempt += 1) {
        results.push(await run(["echo", "x".repeat(5000)], { maxBuffer: 100 }));
      }
      vi.restoreAllMocks();

      expect(new Set(results.map(({ status }) => status))).toStrictEqual(
        new Set([1]),
      );
    });
  });

  describe("executeAsync tee", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("captures the output and relays it to this process as it prints", async () => {
      expect.hasAssertions();

      const standardOutput = vi
        .spyOn(process.stdout, "write")
        .mockReturnValue(true);
      const standardError = vi
        .spyOn(process.stderr, "write")
        .mockReturnValue(true);
      const result = await service.executeAsync(
        node("console.log('out');console.error('err');process.exit(2)"),
        { output: "tee" },
      );

      expect(result).toStrictEqual({
        status: 2,
        stderr: "err\n",
        stdout: "out\n",
        timedOut: false,
      });
      expect(standardOutput).toHaveBeenCalledExactlyOnceWith("out\n");
      expect(standardError).toHaveBeenCalledExactlyOnceWith("err\n");
    });

    it("relays nothing when it only captures", async () => {
      expect.hasAssertions();

      const standardOutput = vi
        .spyOn(process.stdout, "write")
        .mockReturnValue(true);

      await service.executeAsync(node("console.log('out')"));

      expect(standardOutput).not.toHaveBeenCalled();
    });
  });

  describe("executeAsync settling", () => {
    const children: ChildProcess[] = [];
    let afterKill = (_child: ChildProcess): void => {};

    beforeEach(() => {
      vi.spyOn(ChildProcess.prototype, "kill").mockImplementation(function (
        this: ChildProcess,
        signal?: NodeJS.Signals | number,
      ): boolean {
        children.push(this);
        afterKill(this);

        if (this.pid !== undefined) {
          process.kill(this.pid, signal);
        }

        return true;
      });
    });

    afterEach(() => {
      afterKill = () => {};
      children.length = 0;
      vi.restoreAllMocks();
    });

    it("keeps the timeout as the failure when a later child error arrives", async () => {
      expect.hasAssertions();

      afterKill = (child) => {
        child.emit("error", new Error("kill failed"));
      };

      const result = await service.executeAsync(
        node("setTimeout(()=>{},60000)"),
        { timeout: 100 },
      );

      expect(result.timedOut).toBe(true);
      expect(result.failure?.code).toBe("ETIMEDOUT");
    });

    it("leaves no process running and keeps listening for a late child error", async () => {
      expect.hasAssertions();

      const standardOutput = vi.spyOn(process.stdout, "write");

      standardOutput.mockImplementation(() => {
        throw new Error("write failed");
      });

      const result = await service.executeAsync(
        node("console.log('x');setTimeout(()=>{},60000)"),
        { output: "tee" },
      );

      standardOutput.mockRestore();

      expect(result.status).toBe(1);
      expect(result.failure?.message).toBe("write failed");
      expect(children).toHaveLength(1);
      expect(children[0]?.signalCode).toBe("SIGKILL");
      expect(() => children[0]?.emit("error", new Error("late"))).not.toThrow();
    });

    it("keeps listening for a child error after the run settles", async () => {
      expect.hasAssertions();

      await service.executeAsync(node("setTimeout(()=>{},60000)"), {
        timeout: 100,
      });

      expect(children).toHaveLength(1);
      expect(() => children[0]?.emit("error", new Error("late"))).not.toThrow();
    });

    it("stops a process that prints past the cap while relaying it", async () => {
      expect.hasAssertions();

      const standardOutput = vi
        .spyOn(process.stdout, "write")
        .mockReturnValue(true);
      const result = await service.executeAsync(
        node("console.log('x'.repeat(10000));setTimeout(()=>{},60000)"),
        { maxBuffer: 100, output: "tee" },
      );

      expect(result.status).toBe(1);
      expect(result.failure?.code).toBe("ENOBUFS");
      expect(standardOutput).toHaveBeenCalledWith(
        expect.stringContaining("xxxx"),
      );
    });
  });

  describe("execute tee", () => {
    it("rejects tee, which only executeAsync relays, without throwing", () => {
      const result = service.execute(node("console.log('out')"), {
        output: "tee",
      });

      expect(result.status).toBe(1);
      expect(result.failure?.message).toMatch(/executeAsync/v);
      expect(result.stdout).toBe("");
    });
  });

  describe("executeAsync input", () => {
    it("ignores a process that exits without reading its input", async () => {
      expect.hasAssertions();

      const result = await service.executeAsync(node("process.exit(0)"), {
        input: "x".repeat(20_000_000),
      });

      expect(result.status).toBe(0);
    });
  });

  describe("executeAsyncOrThrow", () => {
    it("resolves with the result of a command that succeeds", async () => {
      expect.hasAssertions();

      const result = await service.executeAsyncOrThrow(
        node("console.log('ok')"),
      );

      expect(result.stdout).toBe("ok\n");
    });

    it("rejects with the command line, status, and standard error", async () => {
      expect.hasAssertions();

      await expect(
        service.executeAsyncOrThrow([
          "node",
          "-e",
          "console.error('bad');process.exit(2)",
        ]),
      ).rejects.toThrow(
        new Error(
          "❌ node -e console.error('bad');process.exit(2) exited 2: bad",
        ),
      );
    });
  });

  describe("executeOrThrow", () => {
    it("returns the result of a command that succeeds", () => {
      expect.hasAssertions();

      expect(service.executeOrThrow(node("console.log('ok')")).stdout).toBe(
        "ok\n",
      );
    });

    it("throws the command line, status, and standard error", () => {
      expect.hasAssertions();

      expect(() =>
        service.executeOrThrow([
          "node",
          "-e",
          "console.error('bad');process.exit(2)",
        ]),
      ).toThrow(
        new Error(
          "❌ node -e console.error('bad');process.exit(2) exited 2: bad",
        ),
      );
    });

    it("names why a command never started", () => {
      expect.hasAssertions();

      expect(() =>
        service.executeOrThrow(["processes-missing-executable"]),
      ).toThrow(/^❌ processes-missing-executable exited 1: .*ENOENT/v);
    });
  });

  describe("startDetached", () => {
    it("returns without waiting for the process it starts", async () => {
      expect.hasAssertions();

      const file = path.join(
        createTemporaryDirectory("detached", TEMPORARY_ROOT),
        "done.txt",
      );
      const script =
        "setTimeout(()=>require('fs').writeFileSync(process.argv[1],'x'),200)";

      service.startDetached(node(script, file));

      expect(fs.existsSync(file)).toBe(false);

      await vi.waitFor(() => {
        expect(fs.existsSync(file)).toBe(true);
      });
    });

    it("swallows a command that never starts", async () => {
      expect.hasAssertions();

      expect(() => {
        service.startDetached(["processes-missing-executable"]);
      }).not.toThrow();

      await new Promise((resolve) => {
        setTimeout(resolve, 50);
      });
    });
  });

  describe("the words of a failure", () => {
    const result = { status: 0, stderr: "", stdout: "out", timedOut: false };

    it("writes a command as one line", () => {
      expect(service.commandLine(["git", "status", "-s"])).toBe(
        "git status -s",
      );
    });

    it.each([
      [new Error("boom"), "boom"],
      [42, "42"],
    ])("describes %j as %j", (error, described) => {
      expect(service.describeError(error)).toBe(described);
    });

    it.each([undefined, ""])("fails naming a variable that is %j", (value) => {
      expect(() => service.requireVariable("A", value)).toThrow(
        new Error("❌ A is unset"),
      );
      expect(service.requireVariable("A", "b")).toBe("b");
    });

    it.each([
      [{ ...result, status: 4 }, "❌ a b exited 4"],
      [
        { ...result, failure: { message: "spawn x ENOENT" }, status: 1 },
        "❌ a b exited 1: spawn x ENOENT",
      ],
    ])("requires the success of %j, else throws %j", (failed, message) => {
      expect(service.requireSuccess(result, "a")).toBe("out");
      expect(() => service.requireSuccess(failed, "a b")).toThrow(
        new Error(message),
      );
    });

    it.each([
      [{ stderr: "api down" }, "api down"],
      [{ failure: { message: "spawn npm" }, stderr: "" }, "spawn npm"],
      [{ failure: { message: "killed" }, stderr: "oops\n" }, "oops\nkilled"],
    ])("says %j on standard error as %j", (printed, said) => {
      expect(service.stderrOf(printed)).toBe(said);
    });
  });

  it("hands this process's environment on without the variables named", () => {
    vi.stubEnv("KEPT", "1");
    vi.stubEnv("DROPPED", "1");

    const environment = service.readEnvironmentWithout(new Set(["DROPPED"]));
    vi.unstubAllEnvs();

    expect(environment).toMatchObject({ KEPT: "1" });
    expect(environment).not.toHaveProperty("DROPPED");
  });
});
