import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { GithubService } from "./github.service";

describe(GithubService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GithubService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(GithubService);
  });

  describe("run", () => {
    it("runs the tool with the arguments after it", async () => {
      expect.hasAssertions();

      const { fake, instance } =
        await buildProcessesTestingModule(GithubService);

      instance.run(["one", "two"]);

      expect(fake.commands).toStrictEqual(["gh one two"]);
    });
  });

  describe("runAsync", () => {
    it("runs the tool without blocking", async () => {
      expect.hasAssertions();

      const { fake, instance } =
        await buildProcessesTestingModule(GithubService);

      await instance.runAsync(["one"]);

      expect(fake.commands).toStrictEqual(["gh one"]);
    });
  });

  describe("runOrThrow", () => {
    it("throws naming the command when the tool fails", async () => {
      expect.hasAssertions();

      const { fake, instance } =
        await buildProcessesTestingModule(GithubService);

      fake.script(["gh", "one"], { status: 1, stderr: "boom" });

      expect(() => instance.runOrThrow(["one"])).toThrow(
        "❌ gh one exited 1: boom",
      );
    });
  });

  describe("api", () => {
    it("runs the api subcommand", async () => {
      expect.hasAssertions();

      const { fake, instance } =
        await buildProcessesTestingModule(GithubService);

      instance.api(["x"]);

      expect(fake.commands).toStrictEqual(["gh api x"]);
    });
  });
});
