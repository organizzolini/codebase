import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NeighborhoodService } from "../../../../../../../neighborhood/neighborhood.service";

import { BoundaryFailureService } from "./boundary-failure.service";

import type {
  NxProject,
  NxProjectGraph,
} from "../../../../../../../neighborhood/neighborhood.types";
import type { BoundaryCheckFailure } from "@codependix/output";

/** Every project the stacks below can land in, one nested inside another. */
const PROJECTS: NxProject[] = [
  {
    absoluteRoot: "/workspace/applications/lexico/lexico-api",
    name: "lexico-api",
    tags: [],
  },
  {
    absoluteRoot: "/workspace/applications/lexico/lexico-cli",
    name: "lexico-cli",
    tags: [],
  },
  {
    absoluteRoot:
      "/workspace/packages/ic-suite/codependix/codependix-file-imports",
    name: "codependix-file-imports",
    tags: [],
  },
  {
    absoluteRoot: "/workspace/packages/lexico-db",
    name: "lexico-db",
    tags: [],
  },
  {
    absoluteRoot: "/workspace/packages/lexico-db/fixtures",
    name: "lexico-fixtures",
    tags: [],
  },
];

/** Both apps depend on entities; `codependix-file-imports` is unused. */
const GRAPH: NxProjectGraph = {
  dependencies: {
    "lexico-api": [
      { source: "lexico-api", target: "lexico-db", type: "static" },
    ],
    "lexico-cli": [
      { source: "lexico-cli", target: "lexico-db", type: "static" },
    ],
    "lexico-db": [
      { source: "lexico-db", target: "lexico-fixtures", type: "static" },
    ],
  },
  nodes: Object.fromEntries(
    PROJECTS.map((project) => [
      project.name,
      {
        data: {
          root: project.absoluteRoot.replace("/workspace/", ""),
        },
        name: project.name,
        type: "lib" as const,
      },
    ]),
  ),
};

/** Builds an error whose stack is exactly the given frames. */
function buildError(frames: string[]): Error {
  const error = new ReferenceError(
    "Cannot access 'Word' before initialization",
  );

  error.stack = [
    "ReferenceError: Cannot access 'Word' before initialization",
    ...frames.map((frame) => `    at ${frame}`),
  ].join("\n");

  return error;
}

describe(BoundaryFailureService, () => {
  let service: BoundaryFailureService;

  /** Collects a NestJS-level failure charged to the given projects. */
  function collect(
    error: unknown,
    projects: readonly string[] = ["lexico-cli"],
  ): BoundaryCheckFailure {
    return service.collect({
      error,
      graph: GRAPH,
      level: "nestjsModules",
      projects,
      workspaceProjects: PROJECTS,
    });
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(BoundaryFailureService, {
      providers: [NeighborhoodService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BoundaryFailureService, {
      providers: [NeighborhoodService],
    });

    expect(instance).toBeInstanceOf(BoundaryFailureService);
  });

  it("charges a failure to the projects it was collected for", () => {
    expect(collect(new Error("boom"))).toStrictEqual({
      error: "boom",
      level: "nestjsModules",
      projects: ["lexico-cli"],
    });
  });

  it("records a non-Error rejection as its string form", () => {
    expect(collect("boom").error).toBe("boom");
  });

  // D3: a container that cannot boot fails its own project, and says which
  // project owns the class it could not evaluate.
  it("names the project owning the first frame of a file URL stack", () => {
    const failure = collect(
      buildError([
        "file:///workspace/packages/lexico-db/src/word-form.entity.ts:12:3",
        "ModuleJob.run (node:internal/modules/esm/module_job:271:25)",
      ]),
    );

    expect(failure.ownerProject).toBe("lexico-db");
  });

  it("reads the frames of what an error was caused by", () => {
    const cause = buildError([
      "/workspace/packages/lexico-db/src/word.entity.ts:3:1",
    ]);

    expect(
      collect(new Error("Could not load lexico-cli", { cause })).ownerProject,
    ).toBe("lexico-db");
  });

  it("names the owner from a frame written as a path in parentheses", () => {
    const failure = collect(
      buildError([
        "Object.<anonymous> (/workspace/packages/lexico-db/src/index.ts:4:1)",
      ]),
    );

    expect(failure.ownerProject).toBe("lexico-db");
  });

  // A `file:` URL naming a host is not a path on this machine, and
  // `fileURLToPath` throws on it — which must cost the frame, not the run.
  it("reads a malformed file URL frame as no owner instead of throwing", () => {
    const error = buildError([
      "file://elsewhere/workspace/packages/lexico-db/src/index.ts:1:1",
      "file:///workspace/packages/lexico-db/a%2Fb.ts:1:1",
    ]);

    expect(() => collect(error)).not.toThrow();
    expect(collect(error)).not.toHaveProperty("ownerProject");
  });

  it("keeps reading the stack past a malformed file URL frame", () => {
    const failure = collect(
      buildError([
        "file://elsewhere/workspace/packages/lexico-db/src/index.ts:1:1",
        "/workspace/packages/lexico-db/src/word.entity.ts:3:1",
      ]),
    );

    expect(failure.ownerProject).toBe("lexico-db");
  });

  it("skips frames inside node_modules and Node's own internals", () => {
    const failure = collect(
      buildError([
        "node:internal/modules/esm/module_job:271:25",
        "Reflect.decorate (/workspace/packages/lexico-db/node_modules/typeorm/index.js:1:1)",
        "/workspace/packages/lexico-db/src/word.entity.ts:3:1",
      ]),
      ["lexico-api"],
    );

    expect(failure.ownerProject).toBe("lexico-db");
  });

  it("names the innermost project when one root nests inside another", () => {
    const failure = collect(
      buildError([
        "/workspace/packages/lexico-db/fixtures/word.fixture.ts:1:1",
      ]),
    );

    expect(failure.ownerProject).toBe("lexico-fixtures");
  });

  it("names no owner when the owner is a project already charged", () => {
    const failure = collect(
      buildError([
        "/workspace/packages/lexico-db/src/word-form.entity.ts:12:3",
      ]),
      ["lexico-db"],
    );

    expect(failure).not.toHaveProperty("ownerProject");
  });

  // An error codependix raises itself throws from codependix's own source,
  // which is a workspace project too when it runs from source — but nothing
  // the charged project depends on, so it cannot own the failure.
  it("names no owner when the first project frame is in an unrelated project", () => {
    const failure = collect(
      buildError([
        "TypescriptProjectService.read (/workspace/packages/ic-suite/codependix/codependix-file-imports/src/typescript-project.service.ts:64:11)",
        "/workspace/applications/lexico/lexico-cli/src/main.ts:1:1",
      ]),
    );

    expect(failure).not.toHaveProperty("ownerProject");
  });

  it("skips an unrelated project's frame to reach a dependency's", () => {
    const failure = collect(
      buildError([
        "/workspace/packages/ic-suite/codependix/codependix-file-imports/src/index.ts:1:1",
        "file:///workspace/packages/lexico-db/src/word-form.entity.ts:12:3",
      ]),
    );

    expect(failure.ownerProject).toBe("lexico-db");
  });

  // Another project the charged one does not depend on is not its owner,
  // even when that project's code is what threw.
  it("never names a project that only depends on the charged one", () => {
    const failure = collect(
      buildError(["/workspace/applications/lexico/lexico-api/src/main.ts:1:1"]),
      ["lexico-db"],
    );

    expect(failure).not.toHaveProperty("ownerProject");
  });

  it("reads no file from a frame missing its line and column", () => {
    const failure = collect(
      buildError([
        "/workspace/packages/lexico-db/src/word-form.entity.ts",
        "Word (/workspace/packages/lexico-db/src/word.entity.ts:x:1)",
        "Word (/workspace/packages/lexico-db/src/word.entity.ts:1:)",
      ]),
    );

    expect(failure).not.toHaveProperty("ownerProject");
  });

  // A stack is library input: a frame crafted to make a backtracking parser
  // go polynomial must be read in linear time, and still read as no file.
  it.each([
    ["an unclosed name", "(a".repeat(50_000)],
    ["a closed one", `${"(a".repeat(50_000)}:1:1)`],
    ["a run of separators", `/${":1".repeat(50_000)}`],
  ])("reads an adversarial frame with %s promptly", (_shape, frame) => {
    const startedAt = performance.now();
    const failure = collect(buildError([frame]));

    expect(performance.now() - startedAt).toBeLessThan(500);
    expect(failure).not.toHaveProperty("ownerProject");
  });

  // Guessing would name a project that did nothing wrong.
  it("names no owner when no frame lands inside a known project", () => {
    const failure = collect(
      buildError([
        "/elsewhere/script.ts:1:1",
        "/workspace/packages/lexico-db-legacy/src/index.ts:1:1",
      ]),
    );

    expect(failure).not.toHaveProperty("ownerProject");
  });

  it("names no owner for an error carrying no stack", () => {
    const error = new Error("boom");

    delete error.stack;

    expect(collect(error)).not.toHaveProperty("ownerProject");
  });
});
