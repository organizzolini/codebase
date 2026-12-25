import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RUN_MODULES } from "../../../../../testing/modules";
import {
  buildFixtureProgram,
  buildFixtureServices,
  collectFixtureCallables,
  FIXTURE_ROOT,
} from "../../../../../testing/programs";
import { GraphService } from "../../../graph/graph.service";

import { CallStacksService } from "./call-stacks.service";

import type { MeasuredCallStacks } from "./call-stacks.types";

/** Each entry point's path, as names. */
function paths(stacks: MeasuredCallStacks): string[] {
  return stacks.entryPoints.map((path) =>
    path
      .map((position) =>
        stacks.callables[position]?.address.replace(/^[^#]*#/, ""),
      )
      .join(" > "),
  );
}

/** Reads the call stacks of in-memory files. */
async function read(
  files: Record<string, string>,
): Promise<MeasuredCallStacks> {
  const projectProgram = buildFixtureProgram(files);
  const fixture = buildFixtureServices({ projectProgram });
  const { byId } = collectFixtureCallables({
    projectProgram,
    services: fixture,
  });
  const { module } = await buildTestingModule(CallStacksService, {
    imports: [...RUN_MODULES],
  });
  const { condensed, graph, measurement } = module
    .get(GraphService, { strict: false })
    .assembleCallables({
      callablesById: byId,
      excludeCallees: [],
      includeConstructorEdges: true,
      workspaceRoot: FIXTURE_ROOT,
    });
  // Whatever nothing calls, which spares the fixture a package on disk.
  const entryPoints = [...byId.keys()]
    .filter((callableId) => !graph.callerIdsByCallee.has(callableId))
    .map((callableId) => ({ callableId, kind: "orphan-root" as const }));

  const instance: CallStacksService = module.get(CallStacksService);

  return instance.read({
    callablesById: byId,
    condensed,
    entryPoints,
    graph,
    measurement,
    projectNames: ["example"],
  });
}

describe(CallStacksService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CallStacksService, {
      imports: [...RUN_MODULES],
    });

    expect(instance).toBeInstanceOf(CallStacksService);
  });

  it("counts an unnamed callback's calls towards the function holding it", async () => {
    expect.hasAssertions();

    const stacks = await read({
      "packages/example/index.ts": `
        declare function each(run: () => void): void;
        export function start(): void {
          each(() => { first(); each(() => { second(); first(); }); });
          first();
        }
        function first(): void {}
        function second(): void {}
        // Held by no named callable, so its call counts towards none.
        each(() => { second(); });
      `,
    });

    expect(stacks.callables.map(({ address }) => address)).toStrictEqual([
      "packages/example/index.ts#start",
      "packages/example/index.ts#first",
      "packages/example/index.ts#second",
    ]);
    expect(stacks.callables[0]).toMatchObject({ breadth: 2, depth: 4 });
  });

  it("names no unnamed callback in a path, though it counts in the depth", async () => {
    expect.hasAssertions();

    const stacks = await read({
      "packages/example/index.ts": `
        declare function each(run: () => void): void;
        export function start(): void { each(() => { leaf(); }); }
        function leaf(): void {}
      `,
    });

    expect(paths(stacks)).toStrictEqual(["start > leaf"]);
    expect(stacks.callables[0]?.depth).toBe(3);
  });

  it("keeps two same-named callables apart, and marks a depth that is a floor", async () => {
    expect.hasAssertions();

    const stacks = await read({
      "packages/example/index.ts": `
        declare const hidden: any;
        export function one(): void { const step = (): void => {}; step(); }
        export function two(): void { const step = (): void => { hidden[one.name](); }; step(); }
      `,
    });

    const steps = stacks.callables.filter(({ address }) =>
      address.endsWith("#step"),
    );

    expect(steps.map(({ isLowerBound }) => isLowerBound)).toStrictEqual([
      false,
      true,
    ]);
    expect(stacks.projectNames).toStrictEqual(["example"]);
  });

  it("gives a private or string-named method a row, and the calls its callbacks make", async () => {
    expect.hasAssertions();

    const stacks = await read({
      "packages/example/index.ts": `
        declare function each(run: () => void): void;
        export class Task {
          run(): void { this.#step(); }
          #step(): void { this["do it"](); }
          "do it"(): void { each(() => { leaf(); }); }
        }
        function leaf(): void {}
      `,
    });

    expect(paths(stacks)).toStrictEqual([
      "Task.run > Task.#step > Task.do it > leaf",
    ]);
    expect(stacks.callables.map(({ breadth }) => breadth)).toStrictEqual([
      1, 1, 1, 0,
    ]);
  });

  it.each([
    "export default function (): void { leaf(); }",
    "export default (): void => { leaf(); };",
  ])("keeps the stack of `%s`", async (source) => {
    expect.hasAssertions();

    const stacks = await read({
      "packages/example/index.ts": `${source}\nfunction leaf(): void {}`,
    });

    expect(paths(stacks)).toStrictEqual(["default > leaf"]);
  });

  it("marks the members of a cycle as one", async () => {
    expect.hasAssertions();

    const stacks = await read({
      "packages/example/index.ts": `
        export function start(): void { even(); }
        function even(): void { odd(); }
        function odd(): void { even(); }
      `,
    });
    const [start, even, odd] = stacks.callables.map(({ cycle }) => cycle);

    expect(start).toBeUndefined();
    expect(even).toBeDefined();
    expect(odd).toBe(even);
  });
});
