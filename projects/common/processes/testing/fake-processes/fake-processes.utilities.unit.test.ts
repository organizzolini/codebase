import { Injectable } from "@nestjs/common";
import { describe, expect, it } from "vitest";

import {
  ExecutionService,
  LocatorService,
  NxService,
  SupervisorService,
} from "../../src/index";

import {
  buildProcessesTestingModule,
  createProcessesFake,
  nxCommandLine,
} from "./fake-processes.utilities";

// 🧪 Tests

/** A class under test that runs its commands through the three services. */
@Injectable()
class SampleInstallerService {
  public constructor(
    private readonly execution: ExecutionService,
    private readonly locator: LocatorService,
    private readonly supervisor: SupervisorService,
  ) {}

  public install(): string {
    const pnpm = this.locator.locate("pnpm") ?? "missing";

    const installed = this.supervisor.sequence([[pnpm, "install"]]);
    const status = this.execution.execute(["git", "status"]);

    return installed.stdout + status.stdout;
  }
}

describe(createProcessesFake, () => {
  it("records every command line run, in order, across all three services", async () => {
    expect.hasAssertions();

    const fake = createProcessesFake();

    fake.execution.execute(["git", "status"]);
    await fake.execution.executeAsync(["git", "log", "-1"]);
    fake.execution.startDetached(["server", "--port", "1"]);
    fake.supervisor.sequence([["make"], ["make", "test"]]);

    expect(fake.commands).toStrictEqual([
      "git status",
      "git log -1",
      "server --port 1",
      "make",
      "make test",
    ]);
  });

  it("records the options each command was run with, across the supervisor too", async () => {
    expect.hasAssertions();

    const fake = createProcessesFake();

    fake.execution.execute(["git", "status"], { cwd: "/repo" });
    await fake.execution.executeAsync(["git", "log"], { input: "text" });
    fake.execution.executeOrThrow(["git", "add"], { output: "inherit" });
    fake.execution.startDetached(["server"]);
    fake.supervisor.sequence([["make"]], { maxBuffer: 5 });

    expect(fake.calls).toStrictEqual([
      { command: ["git", "status"], options: { cwd: "/repo" } },
      { command: ["git", "log"], options: { input: "text" } },
      { command: ["git", "add"], options: { output: "inherit" } },
      { command: ["server"], options: undefined },
      { command: ["make"], options: { maxBuffer: 5 } },
    ]);
  });

  it("asks the responder about a command with no script", () => {
    expect.hasAssertions();

    const fake = createProcessesFake();

    fake.script(["git", "log"], { stdout: "scripted" });
    fake.execution.respond((command) => ({ stdout: command.join("+") }));

    expect(fake.execution.execute(["git", "log"]).stdout).toBe("scripted");
    expect(fake.execution.execute(["git", "status"]).stdout).toBe("git+status");
  });

  it("answers an unscripted command with success", () => {
    expect.hasAssertions();

    const fake = createProcessesFake();

    expect(fake.execution.execute(["ls"])).toStrictEqual({
      status: 0,
      stderr: "",
      stdout: "",
      timedOut: false,
    });
  });

  it("answers a scripted failure in the shape of a real result", () => {
    expect.hasAssertions();

    const fake = createProcessesFake();

    fake.script(["git", "tag"], {
      failure: { message: "not a repository" },
      status: 128,
      stderr: "fatal",
    });

    expect(fake.execution.execute(["git", "tag"])).toStrictEqual({
      failure: { message: "not a repository" },
      status: 128,
      stderr: "fatal",
      stdout: "",
      timedOut: false,
    });
  });

  it("throws from executeOrThrow for a scripted failure, naming the command", () => {
    expect.hasAssertions();

    const fake = createProcessesFake();

    fake.script(["git", "tag"], { status: 2, stderr: "boom" });

    expect(() => fake.execution.executeOrThrow(["git", "tag"])).toThrow(
      /git tag/u,
    );
  });

  it("stops a sequence at a scripted failure, recording only the commands it ran", () => {
    expect.hasAssertions();

    const fake = createProcessesFake();

    fake.script(["make", "test"], { status: 1 });
    const result = fake.supervisor.sequence([
      ["make", "build"],
      ["make", "test"],
      ["make", "deploy"],
    ]);

    expect(result.status).toBe(1);
    expect(fake.commands).toStrictEqual(["make build", "make test"]);
  });

  it("reports a scripted missing command as not located, and others as found", () => {
    expect.hasAssertions();

    const fake = createProcessesFake();

    fake.missing("pnpm");

    expect(fake.locator.locate("pnpm")).toBeUndefined();
    expect(fake.locator.locate("git")).toBe("/fake/bin/git");
    expect(fake.commands).toStrictEqual([]);
  });

  it("binds the fakes in place of the real services and records what the class runs", async () => {
    expect.hasAssertions();

    const built = await buildProcessesTestingModule(SampleInstallerService);

    built.fake.missing("pnpm");
    built.fake.script(["git", "status"], { stdout: "clean" });

    expect(built.instance.install()).toBe("clean");
    expect(built.fake.commands).toStrictEqual([
      "missing install",
      "git status",
    ]);
  });

  it("records NxService's run as nxCommandLine's line", async () => {
    expect.hasAssertions();

    const { fake, instance } = await buildProcessesTestingModule(NxService);
    instance.run(["show", "projects"]);

    expect(fake.commands).toStrictEqual([nxCommandLine("show projects")]);
  });
});
