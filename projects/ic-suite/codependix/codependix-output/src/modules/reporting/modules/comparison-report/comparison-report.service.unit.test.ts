import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonReportService } from "./comparison-report.service";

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
    const { instance } = await buildTestingModule(ComparisonReportService);
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonReportService);

    expect(instance).toBeInstanceOf(ComparisonReportService);
  });

  it("renders nothing when nothing changed, whatever projects came or went", () => {
    expect(
      service.render({
        comparison: comparisonOf({}, { created: ["new"] }),
      }),
    ).toBe("");
  });

  it("counts first, then cycles, then each graph", () => {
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
        "### NestJS modules in <code>app</code>",
        "- <code>AppModule</code>: added <code>OutsideModule</code>",
        "### File imports in <code>app</code>",
        "- <code>0.ts</code>: added <code>shared.ts</code>",
      ].join("\n\n"),
    );
  });

  it("names only what joined or left a changed cycle", () => {
    const markdown = service.render({
      comparison: comparisonOf({
        nxProjects: {
          cycles: {
            changed: [{ joined: [project("c")], left: [], members: [] }],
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
      "- <code>new</code> is new, with 3 file imports\n- <code>gone</code> was deleted, with 1 file import",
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

  it("folds a long section", () => {
    const markdown = service.render({
      comparison: comparisonOf({
        fileImports: { created: imports("app", 11) },
      }),
    });

    expect(markdown).toContain(
      "<details><summary>File imports in <code>app</code> (11)</summary>",
    );
  });

  describe("under a character limit", () => {
    const comparison = comparisonOf({
      fileImports: { created: imports("app", 30) },
    });

    it.each([600, 1500])(
      "leaves whole rows out to fit %i, saying how many",
      (maximumCharacters) => {
        const markdown =
          service.render({ comparison, maximumCharacters }) ?? "";
        const shown = markdown.split("\n- <code>").length - 1;

        expect(markdown.length).toBeLessThanOrEqual(maximumCharacters);
        expect(shown).toBeGreaterThan(0);
        expect(markdown).toContain(
          `_${String(30 - shown)} rows left out to fit._`,
        );
      },
    );

    it("skips a row too long to fit and shows those after it", () => {
      const long = Array.from({ length: 40 }, (_, index) =>
        project(`member-${String(index)}`),
      );
      const markdown =
        service.render({
          comparison: comparisonOf({
            fileImports: { created: imports("app", 2) },
            nxProjects: {
              cycles: { changed: [], created: [long], deleted: [] },
            },
          }),
          maximumCharacters: 600,
        }) ?? "";

      expect(markdown).not.toContain("member-0");
      expect(markdown).toContain("**Cycles:** 1 new");
      expect(markdown.split("\n- <code>")).toHaveLength(3);
      expect(markdown).toContain("_1 row left out to fit._");
    });

    it("keeps the counts when no row fits, then only the note", () => {
      const counts = service.render({ comparison, maximumCharacters: 100 });
      const note = service.render({ comparison, maximumCharacters: 40 });

      expect(counts).toBe(
        "## 🕸️ Codependix\n\n**Dependencies:** 30 added\n\n_30 rows left out to fit._",
      );
      expect(note).toBe("_30 rows left out to fit._");
    });

    it("gives nothing when not even the note fits", () => {
      expect(
        service.render({ comparison, maximumCharacters: 10 }),
      ).toBeUndefined();
    });

    it("says row in the singular", () => {
      const single = comparisonOf({
        fileImports: { created: imports("app", 1) },
      });

      expect(
        service.render({ comparison: single, maximumCharacters: 30 }),
      ).toBe("_1 row left out to fit._");
    });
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
            changed: [{ joined: [], left: [project("d")], members: [] }],
            created: [],
            deleted: [],
          },
        },
      }),
    });

    expect(markdown).toContain("; left: <code>d</code>");
    expect(markdown).not.toContain("joined:");
    expect(markdown?.match(/### File imports in .*/g)).toStrictEqual([
      "### File imports in <code></code>",
      "### File imports in <code>a</code>",
      "### File imports in <code>z</code>",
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
      "- <code>src/z.ts</code>: added <code>a.ts</code>\n- _Test files: 1 added, 1 removed_",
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
      `<code>SettingsModule</code> (<code>app</code>, <code>src/${folder}/settings.module.ts</code>)`;

    expect(markdown).toContain(
      `- **New** among NestJS modules: ${named("a")}, ${named("b")}`,
    );
    expect(markdown).toContain(`- ${named("a")}: added <code>AppModule</code>`);
    expect(markdown).toContain(`- ${named("b")}: added <code>AppModule</code>`);
    expect(markdown).toContain(
      `- <code>AppModule</code>: added ${named("a")}, ${named("b")}`,
    );
  });

  it("names a module's project only for another project's, or a shared name", () => {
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
      "- <code>AppModule</code>: added <code>OwnModule</code>, <code>LibModule</code> (<code>lib</code>), <code>RunModule</code> (<code>lib</code>)\n- <code>RunModule</code> (<code>app</code>): added <code>OwnModule</code>",
    );
  });
});
