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

  describe("getConfig", () => {
    it("returns the trimmed value of a setting", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(GitService);

      fake.script(["git", "config", "--get", "user.email"], {
        stdout: "a@b.c\n",
      });

      expect(instance.getConfig("user.email")).toBe("a@b.c");
      expect(fake.commands).toStrictEqual(["git config --get user.email"]);
    });

    it("reads the global file when asked", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(GitService);

      instance.getConfig("user.signingkey", { global: true });

      expect(fake.commands).toStrictEqual([
        "git config --global user.signingkey",
      ]);
    });

    it("returns undefined when the setting is unset", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(GitService);

      fake.script(["git", "config", "--get", "user.email"], { status: 1 });

      expect(instance.getConfig("user.email")).toBeUndefined();
    });
  });

  describe("setGlobalConfig", () => {
    it("sets the value in the global file", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(GitService);

      instance.setGlobalConfig("commit.gpgsign", "true");

      expect(fake.commands).toStrictEqual([
        "git config --global commit.gpgsign true",
      ]);
    });

    it("throws when Git fails", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(GitService);

      fake.script(["git", "config", "--global", "a", "b"], {
        status: 1,
        stderr: "boom",
      });

      expect(() => {
        instance.setGlobalConfig("a", "b");
      }).toThrow("❌ git config --global a b exited 1: boom");
    });
  });
});
