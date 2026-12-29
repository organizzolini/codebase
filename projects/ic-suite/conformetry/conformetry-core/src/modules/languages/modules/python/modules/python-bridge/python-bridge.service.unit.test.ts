import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { useTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DifferencesModule } from "../../../differences/differences.module";
import { ScoringModule } from "../../../scoring/scoring.module";

import { PythonBridgeService } from "./python-bridge.service";

import type { PythonInterpreter } from "../../../../languages.types";
import type * as Testing from "@codebase/testing";
import type { ConformetryDifference } from "@conformetry/interface";
import type childProcess from "node:child_process";

// Calls through by default so most tests exercise the real bridge; the
// failure paths, which need no `python3`, stage a return value instead.
vi.mock("node:child_process", async (importOriginal) => {
  const { mockChildProcess } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockChildProcess(await importOriginal<typeof childProcess>());
});

const spawnSyncMock = vi.mocked(spawnSync);

const PYTHON: PythonInterpreter = {
  command: "python3",
  workingDirectory: process.cwd(),
};

describe(PythonBridgeService, () => {
  let service: PythonBridgeService;

  beforeAll(async () => {
    const built = await buildTestingModule(PythonBridgeService, {
      imports: [DifferencesModule, ScoringModule],
    });

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PythonBridgeService, {
      imports: [DifferencesModule, ScoringModule],
    });

    expect(instance).toBeInstanceOf(PythonBridgeService);
  });

  describe("validatePythonSource", () => {
    it("reports nothing when the instance satisfies the template", () => {
      expect(
        service.validatePythonSource({
          filename: "alpha.py",
          instance: "import os\n\n\ndef alpha():\n    return os\n",
          python: PYTHON,
          template: "import os\n",
        }).differences,
      ).toStrictEqual([]);
    });

    it("reports an import the instance lacks", () => {
      const { differences } = service.validatePythonSource({
        filename: "alpha.py",
        instance: "def alpha():\n    return 1\n",
        python: PYTHON,
        template: "import os\n",
      });

      expect(differences.length).toBeGreaterThan(0);
      expect(differences[0]?.language).toBe("python");
    });

    it.each([
      ["instance", "def (", "import os\n"],
      ["template", "import os\n", "def ("],
    ])(
      "says the %s Python cannot parse went unchecked",
      (_side, instance, template) => {
        expect(
          service.validatePythonSource({
            filename: "alpha.py",
            instance,
            python: PYTHON,
            template,
          }).differences,
        ).toStrictEqual([
          expect.objectContaining({ differenceType: "unchecked" }),
        ]);
      },
    );

    it("ignores statements the template does not declare", () => {
      expect(
        service.validatePythonSource({
          filename: "alpha.py",
          instance: "import os\nimport sys\n",
          python: PYTHON,
          template: "import os\n",
        }).differences,
      ).toStrictEqual([]);
    });
  });

  describe("the configured command", () => {
    const readWorkspace = useTemporaryDirectory("python-command");

    /** Checks a file that lacks an import, through the given command. */
    function check(command: string): ConformetryDifference[] {
      return service.validatePythonSource({
        filename: "alpha.py",
        instance: "",
        python: { command, workingDirectory: readWorkspace() },
        template: "import os\n",
      }).differences;
    }

    it("runs a command with arguments, found from the working directory", () => {
      writeFileTree(readWorkspace(), {
        "tools/run.sh": 'shift\ntouch started\nexec python3 "$@"\n',
      });

      expect(check("sh tools/run.sh run")[0]?.message).toContain("Import");
      expect(existsSync(path.join(readWorkspace(), "started"))).toBe(true);
    });

    it("lets no file of the workspace stand in for a module it loads", () => {
      const broken = 'raise RuntimeError("shadowed")\n';

      writeFileTree(readWorkspace(), {
        "ast.py": broken,
        "json.py": broken,
        "python/__init__.py": broken,
      });

      expect(check("python3")[0]?.message).toContain("Import");
    });

    it("names the option that sets a command which is missing", () => {
      const [difference] = check("no-such-python");

      expect(difference?.message).toContain("no-such-python");
      expect(difference?.fix).toContain("python: { command }");
    });

    it.each([
      ["was not found", 127],
      ["may not be run", 126],
    ])("names the option for a command that %s", (_case, status) => {
      expect(check(`exit ${status};`)[0]?.fix).toContain("python: { command }");
    });

    it.each([
      ["failed", "exit 3;", "exited with status 3"],
      ["was stopped", "kill -9 $$;", "was stopped by SIGKILL"],
      ["wrote no result", "echo broken #", "could not be parsed"],
    ])(
      "tells nobody to install a Python that started and %s",
      (_case, command, reason) => {
        const [difference] = check(command);

        expect(difference?.message).toContain(reason);
        expect(difference?.fix).not.toContain("Install Python");
      },
    );

    it("names the option when no process could be started for the command", () => {
      // The real answer has no output at all.
      const [difference] = service.validatePythonSource({
        filename: "alpha.py",
        instance: "",
        python: { command: "python3", workingDirectory: "/no/such/folder" },
        template: "import os\n",
      }).differences;

      expect(difference?.differenceType).toBe("unchecked");
      expect(difference?.message).toMatch(
        /^Could not run python3: spawnSync \S+ ENOENT$/u,
      );
      expect(difference?.fix).toContain("python: { command }");
    });

    it("reads a result over the megabyte Node allows by default", () => {
      const count = 8000;
      const template = Array.from(
        { length: count },
        (_import, index) => `import module_${index}\n`,
      ).join("");
      const { differences } = service.validatePythonSource({
        filename: "alpha.py",
        instance: "",
        python: { command: "python3", workingDirectory: readWorkspace() },
        template,
      });

      expect(JSON.stringify(differences).length).toBeGreaterThan(1024 * 1024);
      expect(differences).toHaveLength(count);
    }, 60_000);

    it.each([
      [
        "with a reason",
        "echo 'no such environment' >&2; exit 1;",
        "exited with status 1: no such environment",
      ],
      ["in silence", "exit 3;", "exited with status 3"],
    ])(
      "says how a command ended that stops, %s, before it reads a long input",
      (_case, command, ending) => {
        const [difference] = service.validatePythonSource({
          filename: "alpha.py",
          instance: "# long\n".repeat(50_000),
          python: { command, workingDirectory: readWorkspace() },
          template: "import os\n",
        }).differences;

        // Node also reports EPIPE here, which says nothing of the cause.
        expect(difference?.message).toBe(
          `Could not check Python with ${command}, which ${ending}`,
        );
        expect(difference?.fix).not.toContain("Install Python");
      },
    );

    it.each([
      ["is stopped for it", "", "was stopped by SIGTERM"],
      ["ends by itself", "trap 'exit 3' TERM;", "exited with status 3"],
    ])(
      "says briefly that a result is too large, of a command that %s",
      (_case, trap, ending) => {
        // One line, so that its last line is all of it.
        const [difference] = check(String.raw`${trap} yes | tr -d '\n' #`);

        expect(difference?.differenceType).toBe("unchecked");
        expect(difference?.message).toContain(ending);
        expect(difference?.message).toContain("ENOBUFS");
        expect(difference?.message.length).toBeLessThan(1000);
        expect(difference?.fix).not.toContain("Install Python");
      },
      60_000,
    );

    it.each([
      ["failed", "exit 3;", "exited with status 3"],
      ["was stopped", "kill -9 $$;", "was stopped by SIGKILL"],
    ])("keeps the last line of a command that %s", (_case, end, ending) => {
      const [difference] = check(
        String.raw`printf 'Traceback\n  frame\nValueError: bad\n' >&2; ${end}`,
      );

      expect(difference?.message).toContain(ending);
      expect(difference?.message).toMatch(/: ValueError: bad$/u);
      expect(difference?.message).not.toMatch(/^(?:Traceback| {2}frame)/mu);
    });
  });

  it("keeps the folder it is installed in out of the shell", () => {
    spawnSyncMock.mockClear();
    service.validatePythonSource({
      filename: "alpha.py",
      instance: "",
      python: PYTHON,
      template: "import os\n",
    });

    const root = path.join(import.meta.dirname, "../../../../../..");

    expect(existsSync(path.join(root, "python/bridge.py"))).toBe(true);
    expect(spawnSyncMock).toHaveBeenCalledExactlyOnceWith(
      expect.not.stringContaining(root),
      expect.objectContaining({
        env: expect.objectContaining({
          CONFORMETRY_PYTHON_ROOT: root,
        }) as unknown,
      }),
    );
  });

  describe("bridge failures", () => {
    afterEach(() => {
      spawnSyncMock.mockReset();
    });

    /** Compares a file against itself, so only the staged failure shows up. */
    function runBridge(): ConformetryDifference[] {
      return service.validatePythonSource({
        filename: "alpha.py",
        instance: "import os\n",
        python: PYTHON,
        template: "import os\n",
      }).differences;
    }

    function weighBridge(): number {
      return service.validatePythonSource({
        filename: "alpha.py",
        instance: "import os\n",
        python: PYTHON,
        template: "import os\n",
      }).totalWeight;
    }

    it("reports a non-zero exit with whatever the bridge printed", () => {
      spawnSyncMock.mockReturnValue({
        output: [],
        pid: 0,
        signal: null,
        status: 1,
        stderr: "Traceback: boom",
        stdout: "",
      });

      expect(runBridge()[0]).toMatchObject({
        differenceType: "unchecked",
        message: expect.stringContaining("Traceback: boom") as string,
      });
    });

    it("falls back to stdout when the bridge printed nothing to stderr", () => {
      spawnSyncMock.mockReturnValue({
        output: [],
        pid: 0,
        signal: null,
        status: 2,
        stderr: "",
        stdout: "bridge said no",
      });

      expect(runBridge()[0]?.message).toContain("bridge said no");
    });

    it("fills in defaults for an error the bridge only partly described", () => {
      spawnSyncMock.mockReturnValue({
        output: [],
        pid: 0,
        signal: null,
        status: 0,
        stderr: "",
        stdout: JSON.stringify({ differences: [{}] }),
      });

      const [error] = runBridge();

      expect(error?.fix).toBe("Fix the conformance issue.");
      expect(error?.language).toBe("python");
      expect(error?.message).toBe("Python conformance issue found.");
      expect(error?.actual).toBeUndefined();
      expect(error?.expected).toBeUndefined();
    });

    it("carries through every field the bridge did describe", () => {
      spawnSyncMock.mockReturnValue({
        output: [],
        pid: 0,
        signal: null,
        status: 0,
        stderr: "",
        stdout: JSON.stringify({
          differences: [
            {
              actual: "def beta()",
              difference_type: "code",
              expected: "def alpha()",
              fix: "Rename it.",
              language: "python",
              message: "Missing function",
            },
          ],
        }),
      });

      const [error] = runBridge();

      expect(error?.actual).toBe("def beta()");
      expect(error?.expected).toBe("def alpha()");
      expect(error?.fix).toBe("Rename it.");
    });

    it("carries the weight the bridge reported for a finding", () => {
      spawnSyncMock.mockReturnValue({
        output: [],
        pid: 0,
        signal: null,
        status: 0,
        stderr: "",
        stdout: JSON.stringify({
          differences: [{ message: "Missing ClassDef", weight: 24 }],
          total_weight: 30,
        }),
      });

      const [error] = runBridge();

      expect(error?.weight).toBe(24);
      expect(weighBridge()).toBe(30);
    });

    it("defaults a finding the bridge gave no weight to one", () => {
      spawnSyncMock.mockReturnValue({
        output: [],
        pid: 0,
        signal: null,
        status: 0,
        stderr: "",
        stdout: JSON.stringify({ differences: [{}], total_weight: 5 }),
      });

      expect(runBridge()[0]?.weight).toBe(1);
    });

    it("falls back to the findings' own weight when the bridge omits a total", () => {
      spawnSyncMock.mockReturnValue({
        output: [],
        pid: 0,
        signal: null,
        status: 0,
        stderr: "",
        stdout: JSON.stringify({ differences: [{ weight: 4 }, { weight: 3 }] }),
      });

      // A bridge reporting findings but no denominator would otherwise score a
      // perfect 1 on a file it just said was broken.
      expect(weighBridge()).toBe(7);
    });

    it("reports output it cannot parse", () => {
      spawnSyncMock.mockReturnValue({
        output: [],
        pid: 0,
        signal: null,
        status: 0,
        stderr: "",
        stdout: "not json",
      });

      expect(runBridge()[0]?.message).toContain("could not be parsed");
    });
  });
});
