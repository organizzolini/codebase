import path from "node:path";

import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GIT_LOCATION_VARIABLES } from "../../../execution/execution.constants";
import { ExecutionService } from "../../../execution/execution.service";

import { TaskOutputsService } from "./task-outputs.service";

/** What the TaskOutputsService is built with. */
const DEPENDENCIES = { providers: [ExecutionService] };

/** For the tests that run git. */
const PROCESSES = { timeout: 30_000 };

describe(TaskOutputsService, () => {
  let service: TaskOutputsService;

  /** A git repository holding `files`. */
  function createRepository(files: Record<string, string>): string {
    const folder = createTemporaryDirectory("task-outputs");
    const execution = new ExecutionService();
    writeFileTree(folder, files);
    execution.executeOrThrow(["git", "init", "--quiet"], {
      cwd: folder,
      env: execution.readEnvironmentWithout(GIT_LOCATION_VARIABLES),
      replaceEnvironment: true,
    });

    return folder;
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      TaskOutputsService,
      DEPENDENCIES,
    ));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      TaskOutputsService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(TaskOutputsService);
  });

  describe("toOutput", () => {
    it.each([
      [
        "in its project",
        "packages/app",
        "packages/app/..report/a.json",
        { output: "{projectRoot}/..report/a.json" },
      ],
      [
        "elsewhere in the workspace",
        "packages/app",
        "packages/app-reports/a.json",
        { output: "{workspaceRoot}/packages/app-reports/a.json" },
      ],
      [
        "in the root's own project",
        ".",
        "reports/a.json",
        { output: "{projectRoot}/reports/a.json" },
      ],
    ])("names a file %s", (_place, projectRoot, file, expected) => {
      expect(
        service.toOutput({
          file: path.resolve("/workspace", file),
          projectRoot,
          workspaceRoot: "/workspace",
        }),
      ).toStrictEqual({ ...expected, path: file });
    });

    it.each([".", "packages/app"])(
      "names no file outside the workspace, from %s",
      (projectRoot) => {
        expect(
          service.toOutput({
            file: "/elsewhere/a.json",
            projectRoot,
            workspaceRoot: "/workspace",
          }),
        ).toBeUndefined();
      },
    );
  });

  describe("canRestore", () => {
    const words = { output: "{projectRoot}/words.md", path: "app/words.md" };

    it.each([
      ["no file", [], true],
      ["files Nx sees", [words], true],
      ["a file outside the workspace", [words, undefined], false],
      ["an ignored file", [{ ...words, path: "app/ignored.md" }], false],
    ])("answers for %s", (_case, outputs, expected) => {
      expect(service.canRestore(outputs, new Set(["app/ignored.md"]))).toBe(
        expected,
      );
    });
  });

  describe("listIgnored", PROCESSES, () => {
    it("lists what the ignore rules of any folder match, and nothing else", () => {
      const root = createRepository({
        ".gitignore": "*.local.md\n",
        "app/.gitignore": "/words.md\n!kept.local.md\n",
      });
      const files = [
        "app/words.md",
        "app/a b.local.md",
        "app/kept.local.md",
        "lib/words.md",
      ];

      expect(service.listIgnored(files, root)).toStrictEqual({
        files: new Set(["app/a b.local.md", "app/words.md"]),
        problem: undefined,
      });
      expect(service.listIgnored(["lib/words.md"], root).files.size).toBe(0);
    });

    it("lists what the `.nxignore` of any folder matches too, one a deeper one takes back included", () => {
      const root = createRepository({
        ".gitignore": "both.md\n",
        ".nxignore": "*.local.md\n/words.md\nbuilt/\nboth.md\n",
        "app/.nxignore": "/words.md\n!kept.local.md\n",
      });
      const ignored = [
        "both.md",
        "app/words.md",
        "app/a.local.md",
        "app/kept.local.md",
        "app/built/words.md",
        "words.md",
      ];

      expect([
        ...service.listIgnored([...ignored, "lib/words.md"], root).files,
      ]).toStrictEqual(ignored);
    });

    it("asks nothing for no files", () => {
      const execute = vi.spyOn(ExecutionService.prototype, "execute");

      expect(service.listIgnored([], "/anywhere").files.size).toBe(0);
      expect(execute).not.toHaveBeenCalled();
    });

    it("lists every file, and says why, outside a repository, where Nx still reads `.gitignore`", () => {
      const folder = createTemporaryDirectory("no-repository");
      writeFileTree(folder, { ".gitignore": "ignored.md\n" });

      expect(
        service.listIgnored(["words.md", "ignored.md"], folder),
      ).toStrictEqual({
        files: new Set(["ignored.md", "words.md"]),
        problem: expect.stringContaining("not a git repository") as string,
      });
    });

    it.each([
      [
        "refuses",
        { status: 128, stderr: "fatal: beyond a symbolic link\n" },
        "fatal: beyond a symbolic link",
      ],
      [
        "never starts",
        { failure: { message: "spawn git ENOENT" }, status: 1, stderr: "" },
        "spawn git ENOENT",
      ],
    ])(
      "lists every file, and says why, when git %s",
      (_case, answer, problem) => {
        vi.spyOn(ExecutionService.prototype, "execute").mockReturnValue({
          ...answer,
          stdout: "",
          timedOut: false,
        });

        expect(service.listIgnored(["words.md"], "/anywhere")).toStrictEqual({
          files: new Set(["words.md"]),
          problem,
        });
      },
    );
  });
});
