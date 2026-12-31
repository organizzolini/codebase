import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  captureOutput,
  createExecutorContext,
  createTaskGraph,
  overrideEnvironment,
  useTemporaryDirectory,
  writeFileTree,
} from "@codebase/testing";

import measureBatchExecutor from "./batch-executor";
import measureExecutor from "./executor";

import type { GateOptions } from "../../modules/gate/gate.types";
import type { CapturedOutput } from "@codebase/testing";

/** Long enough for one cold run on a slow CI runner. */
const RUN_TIMEOUT = 180_000;

/** Where the fixture workspace keeps its one configuration. */
const CONFIGURATION = "boundaries.config.json";

/**
 * Writes a fixture workspace: `a → b` is forbidden, `c` depends on `a`.
 */
function writeFixtureWorkspace(workspaceRoot: string): void {
  const projects = ["a", "b", "c"];
  const edges: Record<string, string[]> = { a: ["b"], b: [], c: ["a"] };

  writeFileTree(workspaceRoot, {
    "codependix-graph.json": JSON.stringify({
      dependencies: Object.fromEntries(
        projects.map((source) => [
          source,
          (edges[source] ?? []).map((target) => ({
            source,
            target,
            type: "static",
          })),
        ]),
      ),
      nodes: Object.fromEntries(
        projects.map((name) => [
          name,
          {
            data: { root: `packages/${name}`, tags: [`name:${name}`] },
            name,
            type: "lib",
          },
        ]),
      ),
    }),
    [CONFIGURATION]: JSON.stringify({
      boundaries: {
        nxProjects: [
          {
            from: { id: ["a"] },
            kind: "forbid",
            name: "a-is-a-leaf",
            to: { id: ["b"] },
          },
        ],
      },
      projectConfigurationPath: CONFIGURATION,
      projectGraph: "codependix-graph.json",
      projectTsconfigPath: "tsconfig.json",
    }),
    "tsconfig.json": JSON.stringify({}),
  });
}

describe("gate executor against a fixture workspace", () => {
  const fixtureRoot = useTemporaryDirectory("codependix-measure");
  let workspaceRoot: string;
  let output: CapturedOutput;

  /** Everything the gate printed to either stream. */
  const printed = (): string => output.stdout() + output.stderr();

  /** Runs the real executor, collecting everything it printed. */
  async function runGate(args: {
    options?: GateOptions;
    projectName: string;
  }): Promise<{ success: boolean }> {
    return await measureExecutor(
      { configuration: CONFIGURATION, ...args.options },
      createExecutorContext({
        projectName: args.projectName,
        root: workspaceRoot,
      }),
    );
  }

  /** Runs the real batch executor over one task per named project. */
  async function runBatch(
    projectNames: string[],
  ): Promise<Record<string, { success: boolean; terminalOutput: string }>> {
    const taskGraph = createTaskGraph("codependix-measure", projectNames);

    return await measureBatchExecutor(
      taskGraph,
      Object.fromEntries(
        projectNames.map((project) => [
          `${project}:codependix-measure`,
          { configuration: CONFIGURATION },
        ]),
      ),
      {},
      createExecutorContext({ projectName: "a", root: workspaceRoot }),
    );
  }

  beforeAll(() => {
    workspaceRoot = fixtureRoot();
    writeFixtureWorkspace(workspaceRoot);
  });

  beforeEach(() => {
    // The logger would interleave ANSI codes with the text asserted on below.
    overrideEnvironment({ FORCE_COLOR: "0" });
    output = captureOutput();
  });

  it(
    "fails the project a forbidden edge leaves, naming the rule",
    async () => {
      expect.hasAssertions();

      await expect(runGate({ projectName: "a" })).resolves.toStrictEqual({
        success: false,
      });
      expect(printed()).toContain("a-is-a-leaf");
    },
    RUN_TIMEOUT,
  );

  it(
    "passes the project a forbidden edge reaches",
    async () => {
      expect.hasAssertions();

      await expect(runGate({ projectName: "b" })).resolves.toStrictEqual({
        success: true,
      });
    },
    RUN_TIMEOUT,
  );

  it(
    "passes a dependent of the failing project, noting the finding in its dependency",
    async () => {
      expect.hasAssertions();

      await expect(runGate({ projectName: "c" })).resolves.toStrictEqual({
        success: true,
      });
      expect(printed()).toContain("in dependency a");
    },
    RUN_TIMEOUT,
  );

  it(
    "builds over the judged project alone when dependencies is false",
    async () => {
      expect.hasAssertions();

      await expect(
        runGate({ options: { dependencies: false }, projectName: "c" }),
      ).resolves.toStrictEqual({ success: true });
      expect(printed()).not.toContain("a-is-a-leaf");
    },
    RUN_TIMEOUT,
  );

  it(
    "judges the named projects instead of the target's own",
    async () => {
      expect.hasAssertions();

      await expect(
        runGate({ options: { projects: ["b", "a"] }, projectName: "c" }),
      ).resolves.toStrictEqual({ success: false });
    },
    RUN_TIMEOUT,
  );

  it(
    "judges every project a tag selects",
    async () => {
      expect.hasAssertions();

      await expect(
        runGate({ options: { tags: ["name:a"] }, projectName: "c" }),
      ).resolves.toStrictEqual({ success: false });
      expect(printed()).toContain("a-is-a-leaf");
    },
    RUN_TIMEOUT,
  );

  it(
    "judges every project from one batch, failing only the one a forbidden edge leaves",
    async () => {
      expect.hasAssertions();

      const results = await runBatch(["a", "b", "c"]);

      expect(results["a:codependix-measure"]?.success).toBe(false);
      expect(results["a:codependix-measure"]?.terminalOutput).toContain(
        "a-is-a-leaf",
      );
      expect(results["b:codependix-measure"]?.success).toBe(true);
      expect(results["c:codependix-measure"]?.success).toBe(true);
    },
    RUN_TIMEOUT,
  );

  it(
    "gives each project in a batch the verdict its own gate gives it",
    async () => {
      expect.hasAssertions();

      const batched = await runBatch(["a", "b", "c"]);

      // The equivalence the batch rests on: batching changes how many times
      // the run starts, never what any project is told.
      for (const projectName of ["a", "b", "c"]) {
        const alone = await runGate({ projectName });

        expect(batched[`${projectName}:codependix-measure`]?.success).toBe(
          alone.success,
        );
      }
    },
    RUN_TIMEOUT * 2,
  );
});
