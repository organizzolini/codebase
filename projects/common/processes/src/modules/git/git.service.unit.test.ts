import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { GitService } from "./git.service";

describe(GitService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GitService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(GitService);
  });

  describe("run", () => {
    it("runs the tool with the arguments after it", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(GitService);

      instance.run(["one", "two"]);

      expect(fake.commands).toStrictEqual(["git one two"]);
    });
  });

  describe("runAsync", () => {
    it("runs the tool without blocking", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(GitService);

      await instance.runAsync(["one"]);

      expect(fake.commands).toStrictEqual(["git one"]);
    });
  });

  describe("runOrThrow", () => {
    it("throws naming the command when the tool fails", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(GitService);

      fake.script(["git", "one"], { status: 1, stderr: "boom" });

      expect(() => instance.runOrThrow(["one"])).toThrow(
        "❌ git one exited 1: boom",
      );
    });
  });
});
