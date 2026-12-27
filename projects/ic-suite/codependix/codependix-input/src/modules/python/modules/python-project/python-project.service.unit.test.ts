// cspell:ignore cpython -- CPython's real __pycache__ bytecode-cache naming scheme
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectFilesService } from "../../../project-files/project-files.service";

import { PythonProjectService } from "./python-project.service";

/** Writes a project holding the given files under a fresh temp directory. */
async function buildProject(
  files: Record<string, string>,
): Promise<{ absoluteRoot: string }> {
  const workspaceRoot = createTemporaryDirectory("codependix-imports-python");

  for (const [name, text] of Object.entries(files)) {
    await mkdir(path.join(workspaceRoot, path.dirname(name)), {
      recursive: true,
    });
    await writeFile(path.join(workspaceRoot, name), text, "utf8");
  }

  return { absoluteRoot: workspaceRoot };
}

/** One discovered project, as `codependix-nx-projects` hands it over. */
function buildTaggedProject(
  name: string,
  tags: string[],
): { absoluteRoot: string; name: string; tags: string[] } {
  return { absoluteRoot: `/workspace/applications/${name}`, name, tags };
}

/** Detection by tag alone. */
const TAGS = { projectDetection: "tags" } as const;

/** Detection by files as well. */
const CONTENTS = { projectDetection: "contents" } as const;

describe(PythonProjectService, () => {
  let service: PythonProjectService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(PythonProjectService, {
      providers: [ProjectFilesService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PythonProjectService, {
      providers: [ProjectFilesService],
    });

    expect(instance).toBeInstanceOf(PythonProjectService);
  });

  describe("discoverProjects", () => {
    it("keeps only the projects tagged language:python", () => {
      const discovered = service.discoverProjects(
        [
          buildTaggedProject("affirmancy", ["language:python"]),
          buildTaggedProject("lexico", ["language:typescript"]),
        ],
        TAGS,
      );

      expect(discovered.map((project) => project.name)).toStrictEqual([
        "affirmancy",
      ]);
    });

    it.each([
      ["a pyproject.toml", { "pyproject.toml": "" }, 1],
      ["a Python file", { "scripts/run.py": "" }, 1],
      ["a stray Python file", { "run.py": "", "src/index.ts": "" }, 0],
      [
        "a pyproject.toml beside TypeScript",
        { "pyproject.toml": "", "src/index.ts": "" },
        1,
      ],
      [
        "installed or built Python alone",
        {
          ".venv/lib/a.py": "",
          "build/b.py": "",
          "dist/c.py": "",
          "venv/lib/d.py": "",
        },
        0,
      ],
    ])(
      "takes an untagged project with %s by its contents",
      async (_what, files, count) => {
        const { absoluteRoot } = await buildProject(files);
        const projects = [{ absoluteRoot, name: "example", tags: [] }];

        expect(service.discoverProjects(projects, CONTENTS)).toHaveLength(
          count,
        );
        // Read once, then remembered.
        expect(service.discoverProjects(projects, CONTENTS)).toHaveLength(
          count,
        );
        expect(service.discoverProjects(projects, TAGS)).toHaveLength(0);
      },
    );

    it("describes each discovered project", () => {
      const discovered = service.discoverProjects(
        [
          {
            ...buildTaggedProject("affirmancy", ["language:python"]),
            nestedRoots: ["/workspace/nested"],
          },
        ],
        TAGS,
      );

      expect(discovered).toStrictEqual([
        {
          absoluteRoot: "/workspace/applications/affirmancy",
          name: "affirmancy",
          nestedRoots: ["/workspace/nested"],
        },
      ]);
    });
  });

  describe("listSourceFileNames", () => {
    it("lists every .py file beneath a project, sorted", async () => {
      const project = await buildProject({
        "src/__init__.py": "",
        "src/grammars.py": "",
        "src/models.py": "",
      });

      expect(
        service.listSourceFileNames({
          absoluteRoot: project.absoluteRoot,
          name: "example",
        }),
      ).toStrictEqual(
        ["src/__init__.py", "src/grammars.py", "src/models.py"].map((name) =>
          path.join(project.absoluteRoot, name),
        ),
      );
    });

    it("excludes files under __pycache__ and other excluded directories", async () => {
      const project = await buildProject({
        "src/__pycache__/grammars.cpython-312.pyc": "",
        "src/grammars.py": "",
      });

      expect(
        service.listSourceFileNames({
          absoluteRoot: project.absoluteRoot,
          name: "example",
        }),
      ).toStrictEqual([path.join(project.absoluteRoot, "src/grammars.py")]);
    });

    it("excludes non-Python files", async () => {
      const project = await buildProject({
        "README.md": "# example\n",
        "src/grammars.py": "",
      });

      expect(
        service.listSourceFileNames({
          absoluteRoot: project.absoluteRoot,
          name: "example",
        }),
      ).toStrictEqual([path.join(project.absoluteRoot, "src/grammars.py")]);
    });
  });
});
