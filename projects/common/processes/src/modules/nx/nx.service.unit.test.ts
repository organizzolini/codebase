import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { NxService } from "./nx.service";

describe(NxService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NxService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(NxService);
  });

  it("runs nx through pnpm exec", async () => {
    expect.hasAssertions();

    const { fake, instance } = await buildProcessesTestingModule(NxService);

    instance.run(["run", "app:build"], { output: "inherit" });

    expect(fake.commands).toStrictEqual(["pnpm exec nx run app:build"]);
  });

  it("writes the project graph to a file", async () => {
    expect.hasAssertions();

    const { fake, instance } = await buildProcessesTestingModule(NxService);

    instance.graph("graph.json");

    expect(fake.commands).toStrictEqual([
      "pnpm exec nx graph --file=graph.json",
    ]);
  });

  it("names the projects matching the patterns", async () => {
    expect.hasAssertions();

    const { fake, instance } = await buildProcessesTestingModule(NxService);

    fake.script(
      ["pnpm", "exec", "nx", "show", "projects", "--projects", "a,b", "--json"],
      { stdout: '["a","b"]' },
    );

    expect(instance.showProjects("a,b")).toStrictEqual(["a", "b"]);
  });

  it("fails naming the command when Nx fails", async () => {
    expect.hasAssertions();

    const { fake, instance } = await buildProcessesTestingModule(NxService);

    fake.script(["pnpm", "exec", "nx", "graph", "--file=graph.json"], {
      status: 1,
      stderr: "boom",
    });

    expect(() => {
      instance.graph("graph.json");
    }).toThrow("❌ pnpm exec nx graph exited 1: boom");
  });
});
