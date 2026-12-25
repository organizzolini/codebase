import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildProcessesTestingModule } from "../../../testing/fake-processes/fake-processes.utilities";
import { ExecutionService } from "../execution/execution.service";

import { NxService } from "./nx.service";

import type { FakeExecutionCall } from "../../../testing/fake-processes/fake-processes.types";
import type { ExecutionResult } from "../execution/execution.types";

/** A service whose `nx affected` writes `graph` where it is told to. */
async function buildAffected(
  graph: object,
  result: Partial<ExecutionResult> = {},
): Promise<{
  calls: FakeExecutionCall[];
  commands: string[];
  files: string[];
  instance: NxService;
}> {
  const { fake, instance } = await buildProcessesTestingModule(NxService);
  const files: string[] = [];

  fake.execution.respond((command) => {
    const file = command.at(-1)?.replace("--graph=", "") ?? "";

    files.push(file);
    writeFileSync(file, JSON.stringify(graph));

    return result;
  });

  return { calls: fake.calls, commands: fake.commands, files, instance };
}

/** One task as Nx writes it into a task graph file. */
function task(project: string, target: string): object {
  return { projectRoot: `projects/${project}`, target: { project, target } };
}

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

  it("lists each affected project once, sorted, for the requested target only", async () => {
    expect.hasAssertions();

    const { instance } = await buildAffected({
      tasks: {
        tasks: {
          "1": task("web", "lint"),
          "2": task("api", "lint"),
          "3": task("api", "lint"),
          "4": task("core", "build"),
        },
      },
    });

    expect(
      instance.listAffected({ base: "main", target: "lint" }),
    ).toStrictEqual([
      { directory: "projects/api", name: "api" },
      { directory: "projects/web", name: "web" },
    ]);
  });

  it("lists nothing when no task is affected", async () => {
    expect.hasAssertions();

    const { instance } = await buildAffected({ tasks: { tasks: {} } });

    expect(
      instance.listAffected({ base: "main", target: "lint" }),
    ).toStrictEqual([]);
  });

  it.each([
    {
      expected: "--base=main",
      head: undefined,
      // An empty `NX_HEAD` is unset to Nx, which otherwise compares that commit.
      options: { env: { NX_HEAD: "" } },
    },
    {
      expected: "--base=main --head=feature",
      head: "feature",
      options: undefined,
    },
  ])("asks Nx for the tasks with $expected", async (row) => {
    expect.hasAssertions();

    const { expected, head, options } = row;
    const { calls, commands, files, instance } = await buildAffected({
      tasks: { tasks: {} },
    });

    instance.listAffected({ base: "main", head, target: "lint" });

    expect(commands).toStrictEqual([
      `pnpm exec nx affected -t lint ${expected} --graph=${files[0] ?? ""}`,
    ]);
    expect(path.extname(files[0] ?? "")).toBe(".json");
    expect(calls.map((call) => call.options)).toStrictEqual([options]);
  });

  it("removes the graph's folder once it is read", async () => {
    expect.hasAssertions();

    const { files, instance } = await buildAffected({ tasks: { tasks: {} } });
    const service: NxService = instance;

    service.listAffected({ base: "main", target: "lint" });

    expect(existsSync(path.dirname(files[0] ?? ""))).toBe(false);
  });

  it("fails with Nx's error, removing the folder", async () => {
    expect.hasAssertions();

    const { files, instance } = await buildAffected(
      {},
      { status: 1, stderr: "boom" },
    );

    expect(() =>
      instance.listAffected({ base: "main", target: "lint" }),
    ).toThrow("❌ pnpm exec nx affected exited 1: boom");
    expect(existsSync(path.dirname(files[0] ?? ""))).toBe(false);
  });

  it("refuses a graph file of another shape, removing the folder", async () => {
    expect.hasAssertions();

    const { files, instance } = await buildAffected({ tasks: [] });

    expect(() =>
      instance.listAffected({ base: "main", target: "lint" }),
    ).toThrow("expected object");
    expect(existsSync(path.dirname(files[0] ?? ""))).toBe(false);
  });
});
