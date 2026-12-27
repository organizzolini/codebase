import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectFilesService } from "./project-files.service";

describe(ProjectFilesService, () => {
  let service: ProjectFilesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ProjectFilesService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectFilesService);

    expect(instance).toBeInstanceOf(ProjectFilesService);
  });

  it("lists the files of one suffix, sorted, entering no excluded folder", () => {
    const directory = createTemporaryDirectory("project-files");
    writeFileTree(directory, {
      "a.md": "",
      "b/c.py": "",
      "b/skipped/d.py": "",
      "e.py": "",
    });

    expect(
      service.listFiles({
        directory,
        excludedNames: new Set(["skipped"]),
        pattern: /\.py$/u,
      }),
    ).toStrictEqual([
      path.join(directory, "b/c.py"),
      path.join(directory, "e.py"),
    ]);
  });

  it("enters no folder of another project", () => {
    const directory = createTemporaryDirectory("project-files");
    writeFileTree(directory, {
      "a.py": "",
      "packages/b/c.py": "",
      "packages/d.py": "",
    });

    expect(
      service.listFiles({
        directory,
        nestedRoots: [path.join(directory, "packages/b")],
        pattern: /\.py$/u,
      }),
    ).toStrictEqual([
      path.join(directory, "a.py"),
      path.join(directory, "packages/d.py"),
    ]);
  });

  it("lists nothing beneath a missing folder", () => {
    expect(
      service.listFiles({
        directory: path.join(createTemporaryDirectory("project-files"), "none"),
        pattern: /\.py$/u,
      }),
    ).toStrictEqual([]);
  });

  it("keeps each import between owned files once, and says which files have none", () => {
    const imports: Record<string, (string | undefined)[]> = {
      "/app/a.py": [
        "/app/b.py",
        "/app/b.py",
        "/app/a.py",
        "/other/c.py",
        undefined,
      ],
    };
    const files = ["/app/d.py", "/app/b.py", "/app/a.py"];

    expect(
      service.buildImportGraph({
        findTargets: (file) => imports[file] ?? [],
        ownedFileNames: new Set(files),
        project: { absoluteRoot: "/app", name: "app" },
        sourceFileNames: files,
      }),
    ).toStrictEqual({
      edges: [{ source: "a.py", target: "b.py" }],
      fileNames: ["a.py", "b.py", "d.py"],
      isolatedFileNames: ["d.py"],
      projectName: "app",
    });
  });
});
