import { beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";

import dependencyCruiserBatchExecutor from "../src/executors/dependency-cruiser/batch-executor";
import dependencyCruiserExecutor from "../src/executors/dependency-cruiser/executor";
import knipBatchExecutor from "../src/executors/knip/batch-executor";
import knipExecutor from "../src/executors/knip/executor";
import markdownLintBatchExecutor from "../src/executors/markdown-lint/batch-executor";
import markdownLintExecutor from "../src/executors/markdown-lint/executor";
import oxfmtBatchExecutor from "../src/executors/oxfmt/batch-executor";
import oxfmtExecutor from "../src/executors/oxfmt/executor";
import oxlintBatchExecutor from "../src/executors/oxlint/batch-executor";
import oxlintExecutor from "../src/executors/oxlint/executor";
import spellCheckBatchExecutor from "../src/executors/spell-check/batch-executor";
import spellCheckExecutor from "../src/executors/spell-check/executor";
import yamlLintBatchExecutor from "../src/executors/yaml-lint/batch-executor";
import yamlLintExecutor from "../src/executors/yaml-lint/executor";

import type {
  ExecutionResult,
  NxBatchParameters,
  NxBatchResults,
  NxExecutorContext,
} from "@codebase/processes";

/** One linter's executors, and what sets it apart from the others. */
interface LintExecutor {
  readonly batchExecutor: (
    ...parameters: NxBatchParameters<LintOptions>
  ) => Promise<NxBatchResults>;
  readonly command: string;
  readonly executor: (
    options: LintOptions,
    context: NxExecutorContext,
  ) => Promise<{ success: boolean }>;
  /** What it prints to judge a batch where `projects/b` fails. */
  readonly finding: string;
  /** Whether a clean exit still has its output read. */
  readonly judgesCleanExit?: boolean;
}

/** The options of every linter together. */
interface LintOptions {
  readonly configuration: string;
  readonly fix?: boolean;
  readonly write?: boolean;
}

const OPTIONS: LintOptions = { configuration: "configuration/tool.config" };

const PASSED = { success: true, terminalOutput: "" };

const CONTEXT: NxExecutorContext = {
  projectGraph: {
    nodes: {
      a: { data: { root: "projects/a" } },
      b: { data: { root: "projects/b" } },
    },
  },
  projectName: "a",
  root: "/workspace",
};

const LINT_EXECUTORS: Record<string, LintExecutor> = {
  "dependency-cruiser": {
    batchExecutor: dependencyCruiserBatchExecutor,
    command: "/workspace/node_modules/.bin/depcruise",
    executor: dependencyCruiserExecutor,
    finding: JSON.stringify({
      summary: {
        violations: [
          {
            from: "projects/b/src/x.ts",
            rule: { name: "no-circular", severity: "error" },
          },
        ],
      },
    }),
  },
  knip: {
    batchExecutor: knipBatchExecutor,
    command: "/workspace/node_modules/.bin/knip",
    executor: knipExecutor,
    finding: JSON.stringify({ issues: [{ file: "projects/b/src/x.ts" }] }),
    judgesCleanExit: true,
  },
  "markdown-lint": {
    batchExecutor: markdownLintBatchExecutor,
    command: "/workspace/node_modules/.bin/markdownlint-cli2",
    executor: markdownLintExecutor,
    finding: "projects/b/README.md:4 MD022/blanks-around-headings",
  },
  oxfmt: {
    batchExecutor: oxfmtBatchExecutor,
    command: "/workspace/node_modules/.bin/oxfmt",
    executor: oxfmtExecutor,
    finding: "projects/b/src/x.ts\n",
  },
  oxlint: {
    batchExecutor: oxlintBatchExecutor,
    command: "/workspace/node_modules/.bin/oxlint",
    executor: oxlintExecutor,
    finding: JSON.stringify({
      diagnostics: [{ filename: "projects/b/src/x.ts", severity: "error" }],
    }),
  },
  "spell-check": {
    batchExecutor: spellCheckBatchExecutor,
    command: "/workspace/node_modules/.bin/cspell",
    executor: spellCheckExecutor,
    finding: "projects/b/src/x.ts:1:1 - Unknown word (zzz)",
  },
  "yaml-lint": {
    batchExecutor: yamlLintBatchExecutor,
    command: "uv run --project configuration/python yamllint",
    executor: yamlLintExecutor,
    finding: "projects/b/x.yaml:3:1: [error] trailing spaces",
  },
};

const executeAsync = vi.spyOn(ExecutionService.prototype, "executeAsync");

/** The arguments of a batch of one task each for projects `a` and `b`. */
function batchOf(options: LintOptions): NxBatchParameters<LintOptions> {
  return [
    {
      tasks: {
        "a:lint": { target: { project: "a" } },
        "b:lint": { target: { project: "b" } },
      },
    },
    { "a:lint": options, "b:lint": options },
    OPTIONS,
    CONTEXT,
  ];
}

/** Every command run so far, one line each. */
function commands(): string[] {
  return executeAsync.mock.calls.map(([command]) => command.join(" "));
}

/** A finished run. */
function printed(status: number, stdout = ""): ExecutionResult {
  return { status, stderr: "", stdout, timedOut: false };
}

// `NxExecutorService` owns, and its own suite tests, how any tool is judged.
describe("lint executors", () => {
  beforeEach(() => {
    executeAsync.mockReset();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  describe.each(Object.entries(LINT_EXECUTORS))(
    "%s",
    (_name, { batchExecutor, command, executor, finding, judgesCleanExit }) => {
      it("runs its tool over one project", async () => {
        expect.hasAssertions();

        executeAsync.mockResolvedValue(printed(0));

        await expect(executor(OPTIONS, CONTEXT)).resolves.toStrictEqual({
          success: true,
        });
        expect(commands()).toStrictEqual([
          expect.stringContaining(`${command} `),
        ]);
        expect(commands()[0]).toContain(OPTIONS.configuration);
        expect(commands()[0]).toContain("projects/a");
      });

      it("fails one project when its tool does", async () => {
        expect.hasAssertions();

        executeAsync.mockResolvedValue(printed(1, finding));

        await expect(executor(OPTIONS, CONTEXT)).resolves.toStrictEqual({
          success: false,
        });
      });

      it("fails only the project its tool's batch output charges", async () => {
        expect.hasAssertions();

        executeAsync
          .mockResolvedValueOnce(printed(1, finding))
          .mockResolvedValueOnce(printed(1, "its own report"));

        await expect(batchExecutor(...batchOf(OPTIONS))).resolves.toStrictEqual(
          {
            "a:lint": PASSED,
            "b:lint": { success: false, terminalOutput: "its own report" },
          },
        );
        expect(commands()).toStrictEqual([
          expect.stringContaining(`${command} `),
          expect.stringContaining(`${command} `),
        ]);
      });

      it("reads a clean exit's output only when its tool can exit 0 with findings", async () => {
        expect.hasAssertions();

        executeAsync.mockResolvedValue(printed(0, finding));
        const results = await batchExecutor(...batchOf(OPTIONS));

        expect(results["b:lint"]?.success).toBe(judgesCleanExit !== true);
      });
    },
  );

  it.each([
    ["knip", { fix: true }, "--fix", 2],
    ["markdown-lint", { fix: true }, "--fix", 2],
    ["oxfmt", { write: true }, "--write", 1],
    ["oxlint", { fix: true }, "--fix", 1],
  ])(
    "lets %s fix a batch given %o, passing %s in %i run(s)",
    async (name, fixing, flag, runs) => {
      expect.hasAssertions();

      executeAsync.mockResolvedValue(printed(0));
      await LINT_EXECUTORS[name]?.batchExecutor(
        ...batchOf({ ...OPTIONS, ...fixing }),
      );

      expect(commands()).toStrictEqual(
        Array.from({ length: runs }, () => expect.stringContaining(flag)),
      );
    },
  );
});
