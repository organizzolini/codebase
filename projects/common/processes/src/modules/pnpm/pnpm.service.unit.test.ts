import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { PnpmService } from "./pnpm.service";

describe(PnpmService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(PnpmService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(PnpmService);
  });

  describe("run", () => {
    it("runs the tool with the arguments after it", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(PnpmService);

      instance.run(["one", "two"]);

      expect(fake.commands).toStrictEqual(["pnpm one two"]);
    });
  });

  describe("runAsync", () => {
    it("runs the tool without blocking", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(PnpmService);

      await instance.runAsync(["one"]);

      expect(fake.commands).toStrictEqual(["pnpm one"]);
    });
  });

  describe("runOrThrow", () => {
    it("throws naming the command when the tool fails", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(PnpmService);

      fake.script(["pnpm", "one"], { status: 1, stderr: "boom" });

      expect(() => instance.runOrThrow(["one"])).toThrow(
        "❌ pnpm one exited 1: boom",
      );
    });
  });

  describe("exec", () => {
    it("runs the exec subcommand", async () => {
      expect.hasAssertions();

      const { fake, instance } = await buildProcessesTestingModule(PnpmService);

      instance.exec(["x"]);

      expect(fake.commands).toStrictEqual(["pnpm exec x"]);
    });
  });
});
