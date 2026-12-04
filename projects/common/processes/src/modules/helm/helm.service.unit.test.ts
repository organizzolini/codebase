import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { HelmService } from "./helm.service";

describe(HelmService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(HelmService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(HelmService);
  });

  describe("run", () => {
    it("runs the tool with the arguments after it", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(HelmService);

      instance.run(["one", "two"]);

      expect(fake.commands).toStrictEqual(["helm one two"]);
    });
  });

  describe("runAsync", () => {
    it("runs the tool without blocking", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(HelmService);

      await instance.runAsync(["one"]);

      expect(fake.commands).toStrictEqual(["helm one"]);
    });
  });

  describe("runOrThrow", () => {
    it("throws naming the command when the tool fails", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(HelmService);

      fake.script(["helm", "one"], { status: 1, stderr: "boom" });

      expect(() => instance.runOrThrow(["one"])).toThrow(
        "❌ helm one exited 1: boom",
      );
    });
  });
});
