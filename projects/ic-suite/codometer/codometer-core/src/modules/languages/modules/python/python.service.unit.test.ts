import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  EMPTY_PYTHON_RESULT,
  PYTHON_SCRIPT_VARIABLE,
  PythonAnalysisError,
} from "./python.constants";
import { PythonService } from "./python.service";

import type * as Testing from "@codebase/testing";
import type { SpawnSyncReturns } from "node:child_process";

vi.mock("node:child_process", async (importOriginal) => {
  const { mockChildProcess } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockChildProcess(await importOriginal());
});

const spawnSyncMock = vi.mocked(spawnSync);

/** What a finished process answers, changed by `answer`. */
const finished = (
  answer: Partial<SpawnSyncReturns<string>>,
): SpawnSyncReturns<string> => ({
  output: [],
  pid: 1,
  signal: null,
  status: 0,
  stderr: "",
  stdout: JSON.stringify(EMPTY_PYTHON_RESULT),
  ...answer,
});

/** The error Node gives with a process it could not finish writing to or reading from. */
const spawnError = (code: string): Error =>
  Object.assign(new Error(`spawnSync /bin/sh ${code}`), { code });

describe(PythonService, () => {
  let service: PythonService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(PythonService);

    service = instance;
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PythonService);

    expect(instance).toBeInstanceOf(PythonService);
  });

  it("skips the interpreter when there are no python files", () => {
    const result = service.analyze({
      command: "python3",
      pythonFiles: [],
      workingDirectory: "/repo",
    });

    expect(spawnSyncMock).not.toHaveBeenCalled();
    expect(result.files).toBe(0);
  });

  it("passes the discovered file list to the script over stdin", () => {
    spawnSyncMock.mockReturnValue(finished({}));

    service.analyze({
      command: "uv run python",
      pythonFiles: ["src/app.py", "src/other.py"],
      workingDirectory: "/repo",
    });

    expect(spawnSyncMock).toHaveBeenCalledWith(
      expect.stringContaining("uv run python"),
      expect.objectContaining({ input: "src/app.py\nsrc/other.py" }),
    );
  });

  it("runs from the command directory with absolute paths, and answers in its own", () => {
    spawnSyncMock.mockReturnValue(
      finished({
        stdout: JSON.stringify({
          ...EMPTY_PYTHON_RESULT,
          commentTokens: [
            {
              file: "/snapshot/src/app.py",
              line: 1,
              ownLine: true,
              prose: "one",
              source: "# one",
            },
          ],
        }),
      }),
    );

    const result = service.analyze({
      command: "uv run python",
      commandDirectory: "/repo",
      pythonFiles: ["src/app.py"],
      workingDirectory: "/snapshot",
    });

    expect(spawnSyncMock).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("uv run python"),
      expect.objectContaining({
        cwd: "/repo",
        encoding: "utf8",
        input: "/snapshot/src/app.py",
        shell: true,
      }),
    );
    expect(result.commentTokens.map(({ file }) => file)).toStrictEqual([
      "src/app.py",
    ]);
  });

  it("returns parsed python metrics when script execution succeeds", () => {
    spawnSyncMock.mockReturnValue(
      finished({
        stdout: JSON.stringify({
          classes: 1,
          commentLines: 3,
          comments: 2,
          constants: 4,
          decorators: 5,
          docstringLines: 7,
          docstrings: 6,
          files: 8,
          functions: 9,
          imports: 10,
          lines: 11,
          protocols: 12,
        }),
      }),
    );

    const result = service.analyze({
      command: "uv run python",
      pythonFiles: ["src/app.py"],
      workingDirectory: "/repo",
    });

    expect(spawnSyncMock).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("uv run python"),
      expect.objectContaining({
        cwd: "/repo",
        encoding: "utf8",
        input: "src/app.py",
        shell: true,
      }),
    );
    expect(result).toStrictEqual({
      classes: 1,
      commentLines: 3,
      comments: 2,
      constants: 4,
      decorators: 5,
      docstringLines: 7,
      docstrings: 6,
      files: 8,
      functions: 9,
      imports: 10,
      lines: 11,
      protocols: 12,
    });
  });

  it("keeps the folder it is installed in out of the shell", () => {
    spawnSyncMock.mockReturnValue(finished({}));

    service.analyze({
      command: "python3",
      pythonFiles: ["src/app.py"],
      workingDirectory: "/repo",
    });

    const [command, options] = spawnSyncMock.mock.calls[0] ?? [];

    expect(command).not.toContain("python.service.py");
    expect(command).not.toContain("$");
    expect(options).toMatchObject({
      env: {
        [PYTHON_SCRIPT_VARIABLE]: expect.stringMatching(
          /python\.service\.py$/u,
        ) as string,
      },
    });
  });

  it.each<[string, Partial<SpawnSyncReturns<string>>, string]>([
    [
      "is not found",
      { status: 127, stderr: "sh: 1: python9: not found\n" },
      "sh: 1: python9: not found",
    ],
    [
      "may not be run",
      { status: 126, stderr: "sh: 1: python9: Permission denied\n" },
      "sh: 1: python9: Permission denied",
    ],
  ])("says what to set when the command %s", (_case, answer, reason) => {
    spawnSyncMock.mockReturnValue(finished(answer));

    expect(() =>
      service.analyze({
        command: "python9",
        pythonFiles: ["src/app.py"],
        workingDirectory: "/repo",
      }),
    ).toThrow(
      `could not measure Python with \`python9\`: ${reason}. Install Python 3, or set \`python: { command }\``,
    );
  });

  it("says what to set when no process could be started for the command", () => {
    // The real call, whose answer then has no output at all.
    spawnSyncMock.mockReset();

    expect(() =>
      service.analyze({
        command: "python3",
        pythonFiles: ["src/app.py"],
        workingDirectory: "/no/such/folder",
      }),
    ).toThrow(
      /could not measure Python with `python3`: spawnSync \S+ ENOENT\. Install Python 3, or set/u,
    );
  });

  it.each<[string, Partial<SpawnSyncReturns<string>>, string]>([
    ["fails", { status: 1, stderr: "Traceback\nMemoryError\n" }, "MemoryError"],
    ["fails in silence", { status: 3 }, "it exited with status 3"],
    [
      "fails in silence before it reads all of its input",
      { error: spawnError("EPIPE"), status: 3 },
      "it exited with status 3",
    ],
    [
      "fails with one very long line",
      { status: 1, stderr: `${"long ".repeat(10_000)}MemoryError` },
      `${"long ".repeat(98).slice(1)}MemoryError`,
    ],
    [
      "is stopped",
      { signal: "SIGKILL", status: null },
      "it was stopped by SIGKILL",
    ],
    [
      "writes too much",
      {
        error: spawnError("ENOBUFS"),
        signal: "SIGTERM",
        status: null,
      },
      "it was stopped by SIGTERM: spawnSync /bin/sh ENOBUFS",
    ],
    [
      "exits by itself when stopped for writing too much",
      {
        error: spawnError("ENOBUFS"),
        status: 143,
      },
      "it exited with status 143: spawnSync /bin/sh ENOBUFS",
    ],
    [
      "writes too much, and to standard error as well",
      { error: spawnError("ENOBUFS"), status: 143, stderr: "a warning\n" },
      "it exited with status 143: spawnSync /bin/sh ENOBUFS: a warning",
    ],
    ["writes no result", { stdout: "" }, "Unexpected end of JSON input"],
  ])(
    "says why, and nothing of installing Python, when a command that started %s",
    (_case, answer, reason) => {
      spawnSyncMock.mockReturnValue(finished(answer));

      const expected = new PythonAnalysisError("uv run python", reason, true);

      expect(() =>
        service.analyze({
          command: "uv run python",
          pythonFiles: ["src/app.py"],
          workingDirectory: "/repo",
        }),
      ).toThrow(expected);
      expect(expected.message).toBe(
        `could not measure Python with \`uv run python\`: ${reason}.`,
      );
    },
  );

  it("returns empty metrics for no source text", () => {
    const result = service.analyzeContents({
      command: "python3",
      contents: [],
      workingDirectory: "/repo",
    });

    expect(spawnSyncMock).not.toHaveBeenCalled();
    expect(result.files).toBe(0);
  });

  it("stages source text as files and analyzes it from the measured directory", () => {
    let workingDirectory = "";
    let stagedPaths: string[] = [];
    spawnSyncMock.mockImplementation((_command: string, options?: object) => {
      // Narrowed rather than asserted: the mock declares the options as a bare
      // object, and `in` is what turns that into the two fields read here.
      if (options !== undefined && "cwd" in options && "input" in options) {
        workingDirectory = String(options.cwd);
        stagedPaths = String(options.input).split("\n");
      }

      return finished({
        stdout: JSON.stringify({ ...EMPTY_PYTHON_RESULT, functions: 2 }),
      });
    });

    const result = service.analyzeContents({
      command: "uv run python",
      contents: ["def one():\n    return 1\n", "def two():\n    return 2\n"],
      workingDirectory: "/repo",
    });

    // Staged outside the repository, but analyzed from inside it: a command
    // like `uv run python` resolves its environment from the cwd.
    expect(workingDirectory).toBe("/repo");
    expect(stagedPaths).toHaveLength(2);

    for (const stagedPath of stagedPaths) {
      expect(stagedPath.endsWith(".py")).toBe(true);
      // The staging directory is removed once the interpreter has run.
      expect(existsSync(stagedPath)).toBe(false);
    }

    expect(result.functions).toBe(2);
  });
});
