import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonReportService } from "./comparison-report.service";
import { ComparisonLayoutService } from "./modules/comparison-layout/comparison-layout.service";

import type {
  CodependixComparison,
  CodependixGraphType,
  ComparedGraph,
  MeasuredEdge,
  MeasuredNode,
} from "@codependix/interface";

/** A comparison differing only in what is given. */
function comparisonOf(
  graphs: Partial<Record<CodependixGraphType, Partial<ComparedGraph>>> = {},
  projects: Partial<CodependixComparison["projects"]> = {},
  projectFiles: CodependixComparison["projectFiles"] = {},
): CodependixComparison {
  const graph = (given: Partial<ComparedGraph> = {}): ComparedGraph => ({
    created: [],
    cycles: { changed: [], created: [], deleted: [] },
    deleted: [],
    ...given,
  });

  return {
    graphs: {
      fileImports: graph(graphs.fileImports),
      nestjsModules: graph(graphs.nestjsModules),
      nxProjects: graph(graphs.nxProjects),
    },
    projectFiles,
    projects: { created: [], deleted: [], ...projects },
  };
}

/** A file of a project. */
function file(project: string, name: string): MeasuredNode {
  return { name: `packages/${project}/${name}`, project };
}

/** `count` file imports of one project. */
function imports(owner: string, count: number): MeasuredEdge[] {
  return Array.from({ length: count }, (_, index) => ({
    source: file(owner, `${String(index)}.ts`),
    target: file(owner, "shared.ts"),
  }));
}

/** A project at `packages/<name>` holding the files. */
function layout(
  name: string,
  files: readonly string[],
): CodependixComparison["projectFiles"][string] {
  return {
    files: files.map((held) => `packages/${name}/${held}`),
    root: `packages/${name}`,
  };
}

/** A NestJS module of a project. */
function module(owner: string, name: string): MeasuredNode {
  return { file: `packages/${owner}/${name}.ts`, name, project: owner };
}

/** An Nx project. */
function project(name: string): MeasuredNode {
  return { name, project: name };
}

describe(ComparisonReportService, () => {
  let service: ComparisonReportService;

  beforeEach(async () => {
    const { instance } = await buildTestingModule(ComparisonReportService, {
      providers: [ComparisonLayoutService],
    });
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonReportService, {
      providers: [ComparisonLayoutService],
    });

    expect(instance).toBeInstanceOf(ComparisonReportService);
  });

  it("renders nothing when nothing changed, whatever projects came or went", () => {
    expect(
      service.render({
        comparison: comparisonOf({}, { created: ["new"] }),
      }),
    ).toBe("");
  });

  it("counts first, then cycles, Nx projects, then each project", () => {
    const markdown = service.render({
      comparison: comparisonOf(
        {
          fileImports: { created: imports("app", 1) },
          nestjsModules: {
            created: [
              {
                source: { file: "a.ts", name: "AppModule", project: "app" },
                target: { name: "OutsideModule" },
              },
            ],
          },
          nxProjects: {
            cycles: {
              changed: [
                {
                  joined: [project("c")],
                  left: [project("d")],
                  members: [project("a"), project("b"), project("c")],
                },
              ],
              created: [[project("e"), project("f")]],
              deleted: [[project("g"), project("h")]],
            },
            deleted: [{ source: project("a"), target: project("b") }],
          },
        },
        {},
        { app: layout("app", ["0.ts", "shared.ts"]) },
      ),
    });

    expect(markdown).toBe(
      [
        "## 🕸️ Codependix",
        "**Dependencies:** 2 added · 1 removed",
        "**Cycles:** 1 new · 1 changed · 1 gone",
        "_Each line names what imports or depends on others, then what it gained and lost. A cycle is a set where each reaches every other through its dependencies._",
        "### Cycles",
        [
          "- **New** among Nx projects: <code>e</code>, <code>f</code>",
          "- **Changed** among Nx projects, now <code>a</code>, <code>b</code>, <code>c</code>; joined: <code>c</code>; left: <code>d</code>",
          "- **Gone** among Nx projects: <code>g</code>, <code>h</code>",
        ].join("\n"),
        "### Nx project dependencies",
        "- <code>a</code>: removed <code>b</code>",
        "### <code>app</code>",
        "**NestJS modules**",
        "- <code>AppModule</code>: added <code>OutsideModule</code>",
        "**File imports**",
        "- <code>0.ts</code>: added <code>shared.ts</code>",
      ].join("\n\n"),
    );
  });

  it("names only what joined or left a changed cycle", () => {
    const markdown = service.render({
      comparison: comparisonOf({
        nxProjects: {
          cycles: {
            changed: [
              { joined: [project("c")], left: [], members: [project("c")] },
            ],
            created: [],
            deleted: [],
          },
        },
      }),
    });

    expect(markdown).toContain("; joined: <code>c</code>");
    expect(markdown).not.toContain("left:");
  });

  it("gives a new or deleted project's file imports one line each", () => {
    const markdown = service.render({
      comparison: comparisonOf(
        {
          fileImports: {
            created: imports("new", 3),
            deleted: imports("gone", 1),
          },
          nxProjects: {
            created: [{ source: project("new"), target: project("app") }],
          },
        },
        { created: ["new"], deleted: ["gone"] },
      ),
    });

    expect(markdown).toContain(
      "### <code>gone</code>\n\n**File imports**\n\n- Deleted project: 1 file import\n\n### <code>new</code>\n\n**File imports**\n\n- New project: 3 file imports",
    );
    expect(markdown).toContain("- <code>new</code>: added <code>app</code>");
    expect(markdown).not.toContain("packages/new/0.ts");
    expect(markdown).toContain("**Dependencies:** 4 added · 1 removed");
  });

  it("escapes what HTML and markdown would read in a name", () => {
    const markdown = service.render({
      comparison: comparisonOf({
        nxProjects: {
          created: [{ source: project("a<b|`c`"), target: project("d") }],
        },
      }),
    });

    expect(markdown).toContain("<code>a&#60;b&#124;&#96;c&#96;</code>");
  });

  it("folds a long block under its project's heading", () => {
    const markdown = service.render({
      comparison: comparisonOf({
        fileImports: { created: imports("app", 11) },
      }),
    });

    expect(markdown).toContain(
      "### <code>app</code>\n\n<details><summary>File imports (11)</summary>",
    );
  });

  it("leaves whole rows out to fit a limit, saying how many", () => {
    const markdown =
      service.render({
        comparison: comparisonOf({
          fileImports: { created: imports("app", 30) },
        }),
        maximumCharacters: 1500,
      }) ?? "";
    const shown = markdown.split("\n- <code>").length - 1;

    expect(markdown.length).toBeLessThanOrEqual(1500);
    expect(shown).toBeGreaterThan(0);
    expect(markdown).toContain(`_${String(30 - shown)} rows left out to fit._`);
  });

  it("lists files by project, those of no project together, and only what left", () => {
    const markdown = service.render({
      comparison: comparisonOf({
        fileImports: {
          created: [...imports("z", 1), ...imports("a", 1)],
          deleted: [{ source: { name: "loose.ts" }, target: { name: "b.ts" } }],
        },
        nxProjects: {
          cycles: {
            changed: [
              { joined: [], left: [project("d")], members: [project("a")] },
            ],
            created: [],
            deleted: [],
          },
        },
      }),
    });

    expect(markdown).toContain("; left: <code>d</code>");
    expect(markdown).not.toContain("joined:");
    expect(markdown?.match(/### .*/g)).toStrictEqual([
      "### Cycles",
      "### Outside any project",
      "### <code>a</code>",
      "### <code>z</code>",
    ]);
  });

  it("gives each source one line, naming files within their project", () => {
    const source = file("app", "src/a/compare.ts");
    const markdown = service.render({
      comparison: comparisonOf(
        {
          fileImports: {
            created: [
              { source, target: file("app", "src/a/types.ts") },
              { source, target: file("app", "src/a/unique.ts") },
              { source, target: file("app", "src/index.ts") },
            ],
            deleted: [{ source, target: file("app", "src/b/types.ts") }],
          },
        },
        {},
        {
          app: layout("app", [
            "src/a/compare.ts",
            "src/a/types.ts",
            "src/a/unique.ts",
            "src/b/types.ts",
            "src/index.ts",
            "index.ts",
          ]),
        },
      ),
    });

    expect(markdown).toContain(
      "- <code>src/a/compare.ts</code>: added <code>a/types.ts</code>, <code>unique.ts</code>, <code>src/index.ts</code>; removed <code>b/types.ts</code>",
    );
  });

  it.each([
    "src/a.unit.test.ts",
    "src/a.test.tsx",
    "testing/fixtures.ts",
    "tests/helper.py",
    "src/test_a.py",
    "src/a_test.py",
    "conftest.py",
  ])("counts the imports %s makes in one line after the others", (name) => {
    const markdown = service.render({
      comparison: comparisonOf(
        {
          fileImports: {
            created: [
              {
                source: file("testing", name),
                target: file("testing", "a.ts"),
              },
              {
                source: file("testing", "src/z.ts"),
                target: file("testing", "a.ts"),
              },
            ],
            deleted: [
              {
                source: file("testing", name),
                target: file("testing", "b.ts"),
              },
            ],
          },
        },
        {},
        { testing: layout("testing", [name, "a.ts", "b.ts", "src/z.ts"]) },
      ),
    });

    expect(markdown).toContain(
      "**Dependencies:** 2 added · 1 removed (2 from test files)",
    );
    expect(markdown).toContain(
      "- <code>src/z.ts</code>: added <code>a.ts</code>\n\n_Test files: 1 added, 1 removed_",
    );
    expect(markdown).not.toContain(`<code>${name}`);
  });

  it("tells same-named modules of one project apart by their files", () => {
    const declared = (folder: string): MeasuredNode => ({
      file: `packages/app/src/${folder}/settings.module.ts`,
      name: "SettingsModule",
      project: "app",
    });
    const [first, second] = [declared("a"), declared("b")];
    const source = module("app", "AppModule");
    const markdown = service.render({
      comparison: comparisonOf(
        {
          nestjsModules: {
            created: [
              { source: first, target: source },
              { source: second, target: source },
              { source, target: first },
              { source, target: second },
            ],
            cycles: {
              changed: [],
              created: [[first, second]],
              deleted: [],
            },
          },
        },
        {},
        { app: layout("app", []) },
      ),
    });
    const named = (folder: string): string =>
      `<code>SettingsModule</code> (<code>src/${folder}/settings.module.ts</code>)`;
    const elsewhere = (folder: string): string =>
      `<code>SettingsModule</code> (<code>app</code>, <code>src/${folder}/settings.module.ts</code>)`;

    expect(markdown).toContain(
      `- **New** among NestJS modules: ${elsewhere("a")}, ${elsewhere("b")}`,
    );
    expect(markdown).toContain(`- ${named("a")}: added <code>AppModule</code>`);
    expect(markdown).toContain(`- ${named("b")}: added <code>AppModule</code>`);
    expect(markdown).toContain(
      `- <code>AppModule</code>: added ${named("a")}, ${named("b")}`,
    );
  });

  it("names a module's project only for another project's", () => {
    const source = module("app", "AppModule");
    const markdown = service.render({
      comparison: comparisonOf({
        nestjsModules: {
          created: [
            { source, target: module("app", "OwnModule") },
            { source, target: module("lib", "LibModule") },
            { source, target: module("lib", "RunModule") },
            {
              source: module("app", "RunModule"),
              target: module("app", "OwnModule"),
            },
          ],
        },
      }),
    });

    expect(markdown).toContain(
      "- <code>AppModule</code>: added <code>OwnModule</code>, <code>LibModule</code> (<code>lib</code>), <code>RunModule</code> (<code>lib</code>)\n- <code>RunModule</code>: added <code>OwnModule</code>",
    );
  });

  it("holds a project's modules, then its files, then its test files", () => {
    const tested = {
      source: file("app", "src/a.unit.test.ts"),
      target: file("app", "src/a.ts"),
    };
    const markdown = service.render({
      comparison: comparisonOf(
        {
          fileImports: { created: [tested, ...imports("app", 1)] },
          nestjsModules: {
            created: [
              {
                source: module("app", "AppModule"),
                target: module("app", "OwnModule"),
              },
            ],
          },
        },
        {},
        { app: layout("app", ["0.ts", "shared.ts"]) },
      ),
    });

    expect(markdown?.slice(markdown.indexOf("### "))).toBe(
      [
        "### <code>app</code>",
        "**NestJS modules**",
        "- <code>AppModule</code>: added <code>OwnModule</code>",
        "**File imports**",
        "- <code>0.ts</code>: added <code>shared.ts</code>",
        "_Test files: 1 added_",
      ].join("\n\n"),
    );
  });

  it("gathers the projects where only test imports changed in one last line", () => {
    const tested = (owner: string, name: string): MeasuredEdge => ({
      source: file(owner, `${name}.test.ts`),
      target: file(owner, "shared.ts"),
    });
    const markdown = service.render({
      comparison: comparisonOf(
        {
          fileImports: {
            created: [
              tested("b", "one"),
              tested("a", "one"),
              tested("c", "one"),
            ],
            deleted: [tested("a", "two"), tested("a", "three")],
          },
          nxProjects: {
            created: [{ source: project("c"), target: project("d") }],
          },
        },
        {},
        {
          a: layout("a", []),
          b: layout("b", []),
          c: layout("c", []),
        },
      ),
    });

    expect(markdown?.slice(markdown.indexOf("### "))).toBe(
      [
        "### Nx project dependencies",
        "- <code>c</code>: added <code>d</code>",
        "### <code>c</code>",
        "_Test files: 1 added_",
        "Only test imports changed: <code>a</code> (3), <code>b</code> (1)",
      ].join("\n\n"),
    );
  });
});
