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
      comparison: comparisonOf({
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
      }),
    });

    expect(markdown).toBe(
      [
        "## 🕸️ Codependix",
        "**Dependencies:** 2 added · 1 removed",
        "**Cycles:** 1 new · 1 changed · 1 gone",
        "_`a → b` means a imports or depends on b. A cycle is a set where each reaches every other through such arrows._",
        "### Cycles",
        [
          "- **New** among Nx projects: <code>e</code>, <code>f</code>",
          "- **Changed** among Nx projects, now <code>a</code>, <code>b</code>, <code>c</code>; joined: <code>c</code>; left: <code>d</code>",
          "- **Gone** among Nx projects: <code>g</code>, <code>h</code>",
        ].join("\n"),
        "### Nx project dependencies",
        "- removed <code>a</code> → <code>b</code>",
        "### NestJS module imports",
        "- added <code>AppModule</code> (<code>app</code>) → <code>OutsideModule</code>",
        "### File imports in <code>app</code>",
        "- added <code>packages/app/0.ts</code> → <code>packages/app/shared.ts</code>",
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
    expect(markdown).toContain("- added <code>new</code> → <code>app</code>");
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
        const shown = markdown.split("\n- added ").length - 1;

        expect(markdown.length).toBeLessThanOrEqual(maximumCharacters);
        expect(shown).toBeGreaterThan(0);
        expect(markdown).toContain(
          `_${String(30 - shown)} rows left out to fit._`,
        );
      },
    );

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
});
