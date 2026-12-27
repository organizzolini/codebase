import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  edgesOf,
  fileNode,
  measurementOf,
  moduleNode,
  projectAt,
  projectNode,
} from "../../../../../testing/measurements";

import { ComparisonService } from "./comparison.service";

import type { MeasuredNode } from "@codependix/interface";

/** The nodes of names. */
function nodes(...names: string[]): ReturnType<typeof projectNode>[] {
  return names.map((name) => projectNode(name));
}

/** No project paired, each then matched by its name. */
const NONE_MOVED = new Map<string, string>();

describe(ComparisonService, () => {
  let service: ComparisonService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ComparisonService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonService);

    expect(instance).toBeInstanceOf(ComparisonService);
  });

  it("finds nothing comparing a measurement with itself", () => {
    const measurement = measurementOf(
      {
        nxProjects: {
          cycles: [nodes("a", "b")],
          edges: edgesOf(["a>b", "b>a"]),
        },
      },
      [projectAt("a"), projectAt("b")],
    );
    const nothing = {
      created: [],
      cycles: { changed: [], created: [], deleted: [] },
      deleted: [],
    };

    expect(
      service.compare({
        after: measurement,
        before: measurement,
        moves: NONE_MOVED,
        renames: new Map(),
      }),
    ).toStrictEqual({
      graphs: {
        fileImports: nothing,
        nestjsModules: nothing,
        nxProjects: nothing,
      },
      projectFiles: {},
      projects: { created: [], deleted: [] },
    });
  });

  it("lists created and deleted edges, sorted by source then target", () => {
    const { graphs } = service.compare({
      after: measurementOf({
        nxProjects: { edges: edgesOf(["c>a", "a>c", "a>b"]) },
      }),
      before: measurementOf({
        nxProjects: { edges: edgesOf(["b>c", "a>b"]) },
      }),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(graphs.nxProjects.created).toStrictEqual(edgesOf(["a>c", "c>a"]));
    expect(graphs.nxProjects.deleted).toStrictEqual(edgesOf(["b>c"]));
  });

  it("ignores an edge that only turns from implicit to static", () => {
    const edge = { source: projectNode("a"), target: projectNode("b") };
    const { graphs } = service.compare({
      after: measurementOf({
        nxProjects: { edges: [{ ...edge, implicit: false }] },
      }),
      before: measurementOf({
        nxProjects: { edges: [{ ...edge, implicit: true }] },
      }),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect([
      graphs.nxProjects.created,
      graphs.nxProjects.deleted,
    ]).toStrictEqual([[], []]);
  });

  it("shows no import of a moved file", () => {
    const { graphs } = service.compare({
      after: measurementOf({
        fileImports: {
          edges: edgesOf(["packages/a/new.ts>packages/a/b.ts"], fileNode),
        },
        nestjsModules: {
          edges: [
            {
              source: moduleNode("A", "packages/a/new.ts"),
              target: moduleNode("B", "packages/a/b.ts"),
            },
          ],
        },
      }),
      before: measurementOf({
        fileImports: {
          edges: edgesOf(["packages/a/old.ts>packages/a/b.ts"], fileNode),
        },
        nestjsModules: {
          edges: [
            {
              source: moduleNode("A", "packages/a/old.ts"),
              target: moduleNode("B", "packages/a/b.ts"),
            },
          ],
        },
      }),
      moves: NONE_MOVED,
      renames: new Map([["packages/a/old.ts", "packages/a/new.ts"]]),
    });

    expect(
      [graphs.fileImports, graphs.nestjsModules].map((graph) => [
        graph.created,
        graph.deleted,
      ]),
    ).toStrictEqual([
      [[], []],
      [[], []],
    ]);
  });

  it.each([
    ["renamed in its folder", "packages/old", "packages/old"],
    ["moved with its folder", "packages/old", "libraries/new"],
    ["renamed at the workspace root", "", ""],
  ])("matches a project %s by its folder", (_case, from, to) => {
    const comparison = service.compare({
      after: measurementOf({ nxProjects: { edges: edgesOf(["new>a"]) } }, [
        projectAt("a"),
        projectAt("new", to),
      ]),
      before: measurementOf({ nxProjects: { edges: edgesOf(["old>a"]) } }, [
        projectAt("a"),
        projectAt("old", from),
      ]),
      moves: new Map([[from || ".", to || "."]]),
      renames: new Map(),
    });

    expect(comparison.graphs.nxProjects.created).toStrictEqual([]);
    expect(comparison.graphs.nxProjects.deleted).toStrictEqual([]);
    expect(comparison.projects).toStrictEqual({ created: [], deleted: [] });
  });

  it("lists the files of each project whose imports changed, as both sides hold them", () => {
    const comparison = service.compare({
      after: measurementOf(
        {
          fileImports: {
            edges: edgesOf(["packages/new/a.ts>packages/new/b.ts"], fileNode),
          },
        },
        [projectAt("new"), projectAt("still")],
      ),
      before: measurementOf(
        {
          fileImports: {
            edges: edgesOf(["packages/old/c.ts>packages/old/b.ts"], fileNode),
          },
        },
        [projectAt("old"), projectAt("still")],
      ),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(comparison.projectFiles).toStrictEqual({
      new: {
        files: ["packages/new/a.ts", "packages/new/b.ts"],
        root: "packages/new",
      },
      old: {
        files: ["packages/old/b.ts", "packages/old/c.ts"],
        root: "packages/old",
      },
    });
  });

  it("gives the root of a project whose modules alone differ", () => {
    const { projectFiles } = service.compare({
      after: measurementOf(
        {
          nestjsModules: {
            edges: [
              {
                source: moduleNode("AppModule", "packages/app/app.ts"),
                target: moduleNode("LibModule", "packages/lib/lib.ts"),
              },
            ],
          },
        },
        [projectAt("app"), projectAt("lib"), projectAt("still")],
      ),
      before: measurementOf({}, [projectAt("app"), projectAt("lib")]),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(projectFiles).toStrictEqual({
      app: { files: [], root: "packages/app" },
      lib: { files: [], root: "packages/lib" },
    });
  });

  it("names the projects only one side holds", () => {
    const { graphs, projects } = service.compare({
      after: measurementOf({ nxProjects: { edges: edgesOf(["new>a"]) } }, [
        projectAt("a"),
        projectAt("new"),
      ]),
      before: measurementOf({ nxProjects: { edges: edgesOf(["gone>a"]) } }, [
        projectAt("a"),
        projectAt("gone"),
      ]),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(projects).toStrictEqual({ created: ["new"], deleted: ["gone"] });
    expect(graphs.nxProjects.created).toStrictEqual(edgesOf(["new>a"]));
    expect(graphs.nxProjects.deleted).toStrictEqual(edgesOf(["gone>a"]));
  });

  it.each([
    ["a set sharing no two members is new", [["a", "b"]], [["b", "c"]]],
    ["no earlier cycle makes a new one", [], [["b", "c"]]],
  ])("calls it created when %s", (_case, before, after) => {
    const { graphs } = service.compare({
      after: measurementOf({
        nxProjects: { cycles: after.map((set) => nodes(...set)) },
      }),
      before: measurementOf({
        nxProjects: { cycles: before.map((set) => nodes(...set)) },
      }),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(graphs.nxProjects.cycles).toStrictEqual({
      changed: [],
      created: after.map((set) => nodes(...set)),
      deleted: before.map((set) => nodes(...set)),
    });
  });

  it("says what joined and left a cycle sharing two members", () => {
    const { graphs } = service.compare({
      after: measurementOf({
        nxProjects: { cycles: [nodes("a", "b", "d")] },
      }),
      before: measurementOf({
        nxProjects: { cycles: [nodes("a", "b", "c")] },
      }),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(graphs.nxProjects.cycles).toStrictEqual({
      changed: [
        {
          joined: nodes("d"),
          left: nodes("c"),
          members: nodes("a", "b", "d"),
        },
      ],
      created: [],
      deleted: [],
    });
  });

  it("reports two cycles merging as one change, and neither as deleted", () => {
    const { graphs } = service.compare({
      after: measurementOf({
        nxProjects: { cycles: [nodes("a", "b", "c", "d", "e")] },
      }),
      before: measurementOf({
        nxProjects: { cycles: [nodes("a", "b", "c"), nodes("d", "e")] },
      }),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(graphs.nxProjects.cycles).toStrictEqual({
      changed: [
        {
          joined: nodes("d", "e"),
          left: [],
          members: nodes("a", "b", "c", "d", "e"),
        },
      ],
      created: [],
      deleted: [],
    });
  });

  it("finds no change in a cycle whose files only moved", () => {
    const cycle = (name: string): ReturnType<typeof fileNode>[] => [
      fileNode("packages/a/b.ts"),
      fileNode(`packages/a/${name}.ts`),
    ];
    const { graphs } = service.compare({
      after: measurementOf({ fileImports: { cycles: [cycle("z")] } }),
      before: measurementOf({ fileImports: { cycles: [cycle("c")] } }),
      moves: NONE_MOVED,
      renames: new Map([["packages/a/c.ts", "packages/a/z.ts"]]),
    });

    expect(graphs.fileImports.cycles).toStrictEqual({
      changed: [],
      created: [],
      deleted: [],
    });
  });

  it("keeps what a deleted edge was inferred from", () => {
    const edge = {
      implicit: true,
      source: projectNode("a"),
      target: projectNode("b"),
    };

    const { graphs } = service.compare({
      after: measurementOf({}, []),
      before: measurementOf({ nxProjects: { cycles: [], edges: [edge] } }, []),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(graphs.nxProjects.deleted).toStrictEqual([edge]);
  });

  it("matches modules no project declares, and tells same names apart by file", () => {
    const outside = { source: { name: "B" }, target: { name: "A" } };
    const inside = {
      source: { name: "B" },
      target: { file: "a.ts", name: "A", project: "unlisted" },
    };

    const { graphs } = service.compare({
      after: measurementOf(
        { nestjsModules: { cycles: [], edges: [inside, outside] } },
        [],
      ),
      before: measurementOf(
        { nestjsModules: { cycles: [], edges: [outside] } },
        [],
      ),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(graphs.nestjsModules.created).toStrictEqual([inside]);
    expect(graphs.nestjsModules.deleted).toStrictEqual([]);
  });

  it("orders edges to two modules of one name by their files", () => {
    const edge = (
      file?: string,
    ): { source: MeasuredNode; target: MeasuredNode } => ({
      source: { name: "B" },
      target: { ...(file === undefined ? {} : { file }), name: "A" },
    });

    const { graphs } = service.compare({
      after: measurementOf(
        {
          nestjsModules: {
            cycles: [],
            edges: [edge("z.ts"), edge(), edge("a.ts")],
          },
        },
        [],
      ),
      before: measurementOf(),
      moves: NONE_MOVED,
      renames: new Map(),
    });

    expect(graphs.nestjsModules.created).toStrictEqual([
      edge(),
      edge("a.ts"),
      edge("z.ts"),
    ]);
  });
});
