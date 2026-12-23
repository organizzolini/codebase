import { PassThrough } from "node:stream";

import { beforeEach, describe, expect, it, vi } from "vitest";

import eslintBatchExecutor from "./batch-executor";
import { WORKER_HEAP_MEGABYTES } from "./eslint.constants";
import {
  chooseWorkerCount,
  describeBoundaries,
  orderTasksHeaviestFirst,
  parseWorkerResponse,
  resolveEslintOptions,
  runEslintPool,
} from "./eslint.utilities";
import eslintExecutor from "./executor";
import {
  lintProject,
  loadEslintConstructor,
  loadTypeScriptParser,
  runWorkerLoop,
} from "./worker/eslint.worker";

import type {
  BatchedEslintTask,
  EslintBatchExecutorArguments,
  EslintExecutorContext,
  EslintExecutorOptions,
  EslintWorkerRequest,
  LintResult,
} from "./eslint.types";
import type { Command, ExecutionResult } from "@codebase/processes";

/** What a test has a process print. */
type Printed = Pick<
  ExecutionResult,
  "failure" | "status" | "stderr" | "stdout"
>;

const executeAsync = vi.fn<(command: Command) => Promise<Printed>>();
const spawnMock = vi.fn<(...parameters: unknown[]) => FakeChild>();

/** Minimal fake child process speaking the line-delimited worker JSON protocol. */
class FakeChild {
  private readonly closeListeners: ((code: null | number) => void)[] = [];
  public readonly stderr = new PassThrough();
  public readonly stdin = new PassThrough();
  public readonly stdout = new PassThrough();

  public emitClose(code: null | number): void {
    for (const listener of this.closeListeners) {
      listener(code);
    }
  }

  public on(event: string, listener: (code: null | number) => void): this {
    if (event === "close") {
      this.closeListeners.push(listener);
    }

    return this;
  }
}

vi.mock("node:child_process", () => ({
  spawn: (...parameters: unknown[]) => spawnMock(...parameters),
}));

vi.mock("@codebase/processes", () => ({
  ExecutionService: class {
    public executeAsync = executeAsync;

    public stderrOf = ({
      failure,
      stderr,
    }: {
      failure?: { message: string };
      stderr: string;
    }): string => `${stderr}${failure?.message ?? ""}`;
  },
}));

/** Builds batch executor arguments for the named projects. */
function buildArguments(
  names: string[],
  extra: EslintExecutorOptions = {},
  context: EslintExecutorContext = buildContext(names),
): EslintBatchExecutorArguments {
  return [
    {
      tasks: Object.fromEntries(
        names.map((name) => [`${name}:eslint`, { target: { project: name } }]),
      ),
    },
    Object.fromEntries(names.map((name) => [`${name}:eslint`, extra])),
    {},
    context,
  ];
}

/** Builds a project graph context rooted at `projects/<name>`. */
function buildContext(names: string[]): EslintExecutorContext {
  return {
    projectGraph: {
      dependencies: {},
      nodes: Object.fromEntries(
        names.map((name) => [name, { data: { root: `projects/${name}` } }]),
      ),
    },
    root: "/workspace",
  };
}

/** What ESLint reports of one file, clean unless told otherwise. */
function lintResult(result: Partial<LintResult>): LintResult {
  return {
    errorCount: 0,
    fatalErrorCount: 0,
    filePath: "/workspace/projects/a/a.ts",
    messages: [],
    ...result,
  };
}

/** Installs a fake worker that echoes pass/fail verdicts from `decide`. */
function mockHealthyWorker(
  decide: (request: EslintWorkerRequest) => {
    success: boolean;
    terminalOutput: string;
  },
): void {
  spawnMock.mockImplementation(() => {
    const child = new FakeChild();
    let buffer = "";

    child.stdin.on("data", (chunk: Buffer) => {
      buffer += chunk.toString("utf8");

      for (
        let index = buffer.indexOf("\n");
        index !== -1;
        index = buffer.indexOf("\n")
      ) {
        const line = buffer.slice(0, index);

        buffer = buffer.slice(index + 1);

        const request = JSON.parse(line) as EslintWorkerRequest;
        const outcome = decide(request);

        child.stdout.write(
          `${JSON.stringify({ id: request.id, ...outcome })}\n`,
        );
      }
    });
    child.stdin.on("end", () => {
      child.emitClose(0);
    });

    return child;
  });
}

describe("eslint executor and utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    executeAsync.mockReset();
    spawnMock.mockReset();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("resolves defaults, chooses worker counts, sorts heavy roots first, and parses responses", () => {
    expect(resolveEslintOptions({})).toStrictEqual({
      cache: true,
      cacheLocation: ".eslintcache/",
      configuration: "configuration/eslint.config.ts",
      fix: false,
    });

    expect(chooseWorkerCount(1, 8, 32 * 1024 ** 3)).toBe(1);
    expect(chooseWorkerCount(20, 4, 16 * 1024 ** 3)).toBe(4);
    expect(chooseWorkerCount(20, 16, 64 * 1024 ** 3)).toBe(6);

    const tasks: BatchedEslintTask[] = [
      {
        boundaries: "",
        cache: true,
        cacheLocation: ".eslintcache/",
        configuration: "configuration/eslint.config.ts",
        id: "z",
        project: "z",
        root: "projects/ic-suite/codometer/codometer-interface",
      },
      {
        boundaries: "",
        cache: true,
        cacheLocation: ".eslintcache/",
        configuration: "configuration/eslint.config.ts",
        id: "a",
        project: "a",
        root: "projects/caelundas/caelundas-web",
      },
      {
        boundaries: "",
        cache: true,
        cacheLocation: ".eslintcache/",
        configuration: "configuration/eslint.config.ts",
        id: "b",
        project: "b",
        root: "projects/ic-suite/callidescope/callidescope-interface",
      },
    ];

    expect(orderTasksHeaviestFirst(tasks).map(({ id }) => id)).toStrictEqual([
      "a",
      "b",
      "z",
    ]);

    expect(parseWorkerResponse("not-json")).toBeUndefined();
    expect(parseWorkerResponse("[]")).toBeUndefined();
    expect(parseWorkerResponse('{"id":"x"}')).toBeUndefined();
    expect(
      parseWorkerResponse('{"id":"x","success":true,"terminalOutput":""}'),
    ).toStrictEqual({ id: "x", success: true, terminalOutput: "" });
  });

  it("runs a single task as a batch of one, prints its warnings, and needs a known project", async () => {
    expect.hasAssertions();

    mockHealthyWorker(() => ({ success: true, terminalOutput: "1 warning" }));

    await expect(
      eslintExecutor({}, { ...buildContext(["a"]), projectName: "a" }),
    ).resolves.toStrictEqual({ success: true });
    expect(process.stdout.write).toHaveBeenLastCalledWith("1 warning\n");
    await expect(eslintExecutor({}, buildContext(["a"]))).rejects.toThrow(
      "must be run against a project",
    );
    await expect(
      eslintExecutor({}, { ...buildContext([]), projectName: "missing" }),
    ).resolves.toStrictEqual({ success: false });
  });

  it("describes only the projects a project reaches, for the boundary rules", () => {
    const graph = {
      dependencies: {
        a: [
          { target: "b", type: "static" },
          { target: "npm:zod", type: "static" },
        ],
        b: [],
        c: [{ target: "a", type: "static" }],
      },
      nodes: {
        a: { data: { root: "projects/a", tags: ["type:application"] } },
        b: { data: { root: "projects/b", tags: ["type:package"] } },
        c: { data: { root: "projects/c", tags: [] } },
      },
    };

    expect(JSON.parse(describeBoundaries(graph, "a"))).toStrictEqual([
      ["a", "projects/a", ["type:application"], ["b static"]],
      ["b", "projects/b", ["type:package"], []],
    ]);
  });

  it("drives a worker pool for batched checks, runs fixes alone, and fails cleanly if a worker crashes", async () => {
    expect.hasAssertions();

    await expect(
      runEslintPool({ tasks: [], workspaceRoot: "/workspace" }),
    ).resolves.toStrictEqual({});

    mockHealthyWorker((request) =>
      request.id === "b:eslint"
        ? { success: false, terminalOutput: "1 error" }
        : { success: true, terminalOutput: "" },
    );

    const batched = await eslintBatchExecutor(
      ...buildArguments(["a", "b", "ghost"], {}, buildContext(["a", "b"])),
    );

    expect(batched).toStrictEqual({
      "a:eslint": { success: true, terminalOutput: "" },
      "b:eslint": { success: false, terminalOutput: "1 error" },
      "ghost:eslint": {
        success: false,
        terminalOutput: "The project graph has no project named ghost.",
      },
    });

    expect(spawnMock.mock.lastCall?.[1]).toContain(
      `--max-old-space-size=${String(WORKER_HEAP_MEGABYTES)}`,
    );

    executeAsync.mockResolvedValueOnce({
      status: 0,
      stderr: "",
      stdout: "fixed",
    });

    const fixed = await eslintBatchExecutor(
      ...buildArguments(["a"], { fix: true }),
    );

    expect(fixed).toStrictEqual({
      "a:eslint": { success: true, terminalOutput: "fixed" },
    });

    spawnMock.mockImplementationOnce(() => {
      const child = new FakeChild();

      child.stdin.on("data", () => {
        child.stderr.write("OOM");
        child.emitClose(134);
      });

      return child;
    });

    const crashed = await runEslintPool({
      tasks: [
        {
          boundaries: "",
          cache: false,
          cacheLocation: ".eslintcache/",
          configuration: "configuration/eslint.config.ts",
          id: "a:eslint",
          project: "a",
          root: "projects/a",
        },
      ],
      workerCount: 2,
      workspaceRoot: "/workspace",
    });

    expect(crashed["a:eslint"]?.success).toBe(false);
    expect(crashed["a:eslint"]?.terminalOutput).toContain("134");
  });

  it("replaces a worker after a large project or a crash", async () => {
    expect.hasAssertions();

    const lint = async (...roots: string[]): Promise<unknown> =>
      await runEslintPool({
        tasks: roots.map((root) => ({
          boundaries: "",
          cache: true,
          cacheLocation: ".eslintcache/",
          configuration: "configuration/eslint.config.ts",
          id: root,
          project: root,
          root,
        })),
        workerCount: 1,
        workspaceRoot: "/workspace",
      });
    const success = { success: true, terminalOutput: "" };

    mockHealthyWorker(() => success);

    await expect(lint("a", "b", "caelundas-web")).resolves.toStrictEqual({
      a: success,
      b: success,
      "caelundas-web": success,
    });
    expect(spawnMock).toHaveBeenCalledTimes(2);

    spawnMock.mockImplementationOnce(() => {
      const child = new FakeChild();

      setImmediate(() => {
        child.emitClose(1);
      });

      return child;
    });

    await expect(lint("a", "b")).resolves.toMatchObject({
      a: { success: false },
      b: success,
    });
  });

  it("lints a project via lintProject, clears TypeScript caches, and captures thrown errors", async () => {
    expect.hasAssertions();

    const clearCaches = vi.fn<() => void>();

    class FakeEslint {
      public async lintFiles(): Promise<readonly LintResult[]> {
        return await Promise.resolve([lintResult({})]);
      }

      public async loadFormatter(): Promise<{
        format: () => string;
      }> {
        return await Promise.resolve({ format: () => "  0 errors  " });
      }
    }

    const ok = await lintProject(
      FakeEslint,
      { clearCaches },
      {
        boundaries: "",
        cache: false,
        cacheLocation: ".eslintcache/",
        configuration: "configuration/eslint.config.ts",
        id: "a:eslint",
        project: "a",
        projectRoot: "projects/a",
        workspaceRoot: "/workspace",
      },
    );

    expect(ok).toStrictEqual({
      id: "a:eslint",
      success: true,
      terminalOutput: "0 errors",
    });
    expect(clearCaches).toHaveBeenCalledTimes(1);

    class ThrowingEslint {
      public async lintFiles(): Promise<never> {
        return await Promise.reject(new Error("boom"));
      }

      public async loadFormatter(): Promise<{ format: () => string }> {
        return await Promise.resolve({ format: () => "" });
      }
    }

    const failed = await lintProject(
      ThrowingEslint,
      { clearCaches },
      {
        boundaries: "",
        cache: false,
        cacheLocation: ".eslintcache/",
        configuration: "configuration/eslint.config.ts",
        id: "b:eslint",
        project: "b",
        projectRoot: "projects/b",
        workspaceRoot: "/workspace",
      },
    );

    expect(failed.success).toBe(false);
    expect(failed.terminalOutput).toContain("boom");
    expect(clearCaches).toHaveBeenCalledTimes(2);

    const nonErrorPayload = Object.assign(Object.create(null) as Error, {
      toString: () => "plain-string-error",
    });

    class NonErrorThrowingEslint {
      public async lintFiles(): Promise<never> {
        await Promise.resolve();
        throw nonErrorPayload;
      }

      public async loadFormatter(): Promise<{ format: () => string }> {
        return await Promise.resolve({ format: () => "" });
      }
    }

    const nonError = await lintProject(
      NonErrorThrowingEslint,
      { clearCaches },
      {
        boundaries: "",
        cache: false,
        cacheLocation: ".eslintcache/",
        configuration: "configuration/eslint.config.ts",
        id: "c:eslint",
        project: "c",
        projectRoot: "projects/c",
        workspaceRoot: "/workspace",
      },
    );

    expect(nonError.terminalOutput).toBe("plain-string-error");

    const collectGarbage = vi.fn<(options: object) => void>();
    const input = new PassThrough();
    const writes: string[] = [];

    input.write("\n");
    input.write(
      `${JSON.stringify({
        boundaries: "",
        cache: false,
        cacheLocation: ".eslintcache/",
        configuration: "configuration/eslint.config.ts",
        id: "loop:eslint",
        project: "loop",
        projectRoot: "projects/a",
        workspaceRoot: "/workspace",
      })}\n`,
    );
    input.end();

    const argv = ["node", "integration/src/executors/eslint/eslint.worker.ts"];

    vi.stubGlobal("gc", collectGarbage);
    await runWorkerLoop({
      argv,
      ESLint: FakeEslint,
      input,
      output: {
        write: (chunk: string | Uint8Array) => {
          writes.push(String(chunk));

          return true;
        },
      },
      tsParser: { clearCaches },
      workspaceRoot: process.cwd(),
    });

    vi.unstubAllGlobals();

    // A plain collection leaves the last project's types in memory.
    expect(collectGarbage).toHaveBeenCalledExactlyOnceWith({
      execution: "sync",
      flavor: "last-resort",
      type: "major",
    });

    // The pattern `@nx/eslint-plugin` knows ESLint's binary by.
    expect(argv[1]).toMatch(/node_modules.*[\/\\]eslint(?:\.js)?$/v);

    const defaultInput = new PassThrough();

    defaultInput.end();
    await runWorkerLoop({ argv: [], input: defaultInput });

    class FatalErrorEslint {
      public async lintFiles(): Promise<readonly LintResult[]> {
        return await Promise.resolve([lintResult({ fatalErrorCount: 1 })]);
      }

      public async loadFormatter(): Promise<{ format: () => string }> {
        return await Promise.resolve({ format: () => "fatal" });
      }
    }

    const fatal = await lintProject(
      FatalErrorEslint,
      { clearCaches },
      {
        boundaries: "",
        cache: false,
        cacheLocation: ".eslintcache/",
        configuration: "configuration/eslint.config.ts",
        id: "fatal:eslint",
        project: "fatal",
        projectRoot: "projects/f",
        workspaceRoot: "/workspace",
      },
    );

    expect(fatal.success).toBe(false);

    expect(writes).toHaveLength(1);
    expect(writes[0]).toContain('"id":"loop:eslint"');
    expect(typeof loadEslintConstructor(process.cwd())).toBe("function");
    expect(typeof loadTypeScriptParser(process.cwd()).clearCaches).toBe(
      "function",
    );
  });
});
