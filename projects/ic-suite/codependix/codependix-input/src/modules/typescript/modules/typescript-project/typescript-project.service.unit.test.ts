import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import ts from "typescript";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TypescriptProjectConfigurationError } from "../../typescript.constants";

import { TypescriptProjectService } from "./typescript-project.service";

import type { TypescriptProject } from "../../typescript.types";

/** Where the test projects keep their TypeScript configuration, under their root. */
const PROJECT_TSCONFIG_PATH = "configuration/tsconfig.json";

/** Writes a project holding one source file, and returns its description. */
async function buildProject(args: {
  configuration?: string;
  name: string;
  sources?: Record<string, string>;
}): Promise<TypescriptProject> {
  const workspaceRoot = createTemporaryDirectory("codependix-imports");
  const root = path.join(workspaceRoot, "packages", args.name);

  await mkdir(path.join(root, "src"), { recursive: true });
  await mkdir(path.join(root, "configuration"), { recursive: true });
  await writeFile(
    path.join(root, PROJECT_TSCONFIG_PATH),
    args.configuration ??
      JSON.stringify({
        compilerOptions: { moduleResolution: "bundler", noLib: true },
        include: ["../src/**/*.ts"],
      }),
    "utf8",
  );

  for (const [name, text] of Object.entries(
    args.sources ?? { "src/index.ts": "export function entry(): void {}\n" },
  )) {
    await writeFile(path.join(root, name), text, "utf8");
  }

  return {
    absoluteRoot: root,
    name: args.name,
    tsconfigPath: path.join(root, PROJECT_TSCONFIG_PATH),
  };
}

describe(TypescriptProjectService, () => {
  let service: TypescriptProjectService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      TypescriptProjectService,
    ));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** Each program's own files, told from the project's folder. */
  function listRootFiles(project: TypescriptProject): string[][] {
    return service
      .buildProgram(project)
      .programs.map(({ program }) =>
        program
          .getRootFileNames()
          .map((fileName) => path.relative(project.absoluteRoot, fileName)),
      );
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TypescriptProjectService);

    expect(instance).toBeInstanceOf(TypescriptProjectService);
  });

  it("describes a project by its root, Nx name, and configured tsconfig path", () => {
    const described = service.describeProject(
      {
        absoluteRoot: "/workspace/packages/example",
        name: "example",
        nestedRoots: ["/workspace/nested"],
      },
      PROJECT_TSCONFIG_PATH,
    );

    expect(described).toStrictEqual({
      absoluteRoot: "/workspace/packages/example",
      name: "example",
      nestedRoots: ["/workspace/nested"],
      tsconfigPath: path.join(
        "/workspace/packages/example",
        PROJECT_TSCONFIG_PATH,
      ),
    });
  });

  it("discovers only projects carrying a tsconfig at the configured path", async () => {
    const withConfig = await buildProject({ name: "with-config" });
    const withoutConfigRoot = path.dirname(withConfig.absoluteRoot);

    const discovered = service.discoverProjects(
      [
        { absoluteRoot: withConfig.absoluteRoot, name: "with-config" },
        { absoluteRoot: withoutConfigRoot, name: "without-config" },
      ],
      PROJECT_TSCONFIG_PATH,
    );

    expect(discovered.map((project) => project.name)).toStrictEqual([
      "with-config",
    ]);
    expect(discovered[0]?.absoluteRoot).toBe(withConfig.absoluteRoot);
  });

  it("does not take a tsconfig at the project root for the configured one", async () => {
    const project = await buildProject({ name: "misplaced" });

    expect(
      service.discoverProjects(
        [{ absoluteRoot: project.absoluteRoot, name: "misplaced" }],
        "tsconfig.json",
      ),
    ).toStrictEqual([]);
  });

  it("leaves the files of the projects beneath out of a program", async () => {
    const project = await buildProject({ name: "example" });
    const nested = path.join(project.absoluteRoot, "src/nested");
    await mkdir(nested);
    await writeFile(path.join(nested, "index.ts"), "export {};\n", "utf8");

    const listed = (nestedRoots: string[]): string[] =>
      listRootFiles({ ...project, nestedRoots }).flat();

    expect(listed([])).toHaveLength(2);
    expect(listed([nested])).toStrictEqual([path.join("src", "index.ts")]);
  });

  it("builds a program from a project's tsconfig", async () => {
    const project = await buildProject({ name: "example" });

    const projectProgram = service.buildProgram(project);

    expect(projectProgram.programs).toHaveLength(1);
    expect(projectProgram.project).toBe(project);
  });

  it("names a referenced tsconfig that does not exist, and the one that names it", async () => {
    const project = await buildProject({
      configuration: JSON.stringify({
        files: [],
        references: [{ path: "./tsconfig.lib.json" }],
      }),
      name: "missing",
    });

    expect(() => service.buildProgram(project)).toThrow(
      `Could not read ${project.tsconfigPath}: it references ${path.join(path.dirname(project.tsconfigPath), "tsconfig.lib.json")}, which does not exist`,
    );
  });

  it("follows a tsconfig without files into those it references", async () => {
    const project = await buildProject({
      configuration: JSON.stringify({
        files: [],
        references: [
          { path: "../../other" },
          { path: "./tsconfig.solution.json" },
        ],
      }),
      name: "solution",
      sources: { "src/index.spec.ts": "", "src/index.ts": "" },
    });
    writeFileTree(project.absoluteRoot, {
      "configuration/tsconfig.lib.json": JSON.stringify({
        compilerOptions: { noLib: true },
        exclude: ["../src/**/*.spec.ts"],
        include: ["../src/**/*.ts"],
      }),
      "configuration/tsconfig.solution.json": JSON.stringify({
        files: [],
        references: [
          { path: "./tsconfig.lib.json" },
          { path: "./tsconfig.spec.json" },
          { path: "./tsconfig.json" },
        ],
      }),
      "configuration/tsconfig.spec.json": JSON.stringify({
        compilerOptions: { noLib: true },
        include: ["../src/**/*.ts"],
      }),
    });

    expect(listRootFiles(project)).toStrictEqual([
      [path.join("src", "index.ts")],
      [path.join("src", "index.spec.ts")],
    ]);
  });

  it("builds an empty program for a solution of other projects alone", async () => {
    const project = await buildProject({
      configuration: JSON.stringify({
        files: [],
        references: [{ path: "../../other" }],
      }),
      name: "root",
    });

    expect(listRootFiles(project)).toStrictEqual([[]]);
  });

  it("leaves a file the project only imports out of the program", async () => {
    const project = await buildProject({
      name: "importer",
      sources: {
        "outside.ts": "export const outside = 1;\n",
        "src/index.ts":
          'import { outside } from "../outside";\nexport const inside = outside;\n',
      },
    });

    const { programs } = service.buildProgram(project);

    expect(
      programs.map(({ program }) =>
        program.getSourceFiles().map((file) => path.basename(file.fileName)),
      ),
    ).toStrictEqual([["index.ts"]]);
  });

  it("throws when a tsconfig cannot be read", async () => {
    const project = await buildProject({
      configuration: "{ not valid json",
      name: "broken",
    });

    expect(() => service.buildProgram(project)).toThrow(
      TypescriptProjectConfigurationError,
    );
  });

  it("resolves a path through symlinks", () => {
    expect(service.toRealPath("/workspace/packages/example/src/index.ts")).toBe(
      ts.sys.realpath?.("/workspace/packages/example/src/index.ts"),
    );
  });

  it("returns the path unchanged when the host offers no realpath", () => {
    const mutableSys: { realpath?: ((path: string) => string) | undefined } =
      ts.sys;
    const originalRealpath = mutableSys.realpath;
    mutableSys.realpath = undefined;

    try {
      expect(
        service.toRealPath("/workspace/packages/example/src/index.ts"),
      ).toBe("/workspace/packages/example/src/index.ts");
    } finally {
      mutableSys.realpath = originalRealpath;
    }
  });
});
