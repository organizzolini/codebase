import { FsTree } from "nx/src/generators/tree";
import { beforeAll, describe, expect, it } from "vitest";

import { WorkspaceProjectModule } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectsService } from "./projects.service";

import type { ProjectScope } from "../../../instances/instances.types";

/** A workspace whose packages are projects by their manifest alone. */
const ROOT_MANIFEST = '{"name":"acme","workspaces":["packages/*"]}';

describe(ProjectsService, () => {
  let service: ProjectsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ProjectsService, {
      imports: [WorkspaceProjectModule],
    }));
  });

  /** Writes a workspace of the given files. */
  function createWorkspace(files: Record<string, string>): string {
    const workspaceRoot = createTemporaryDirectory("nx-projects");

    writeFileTree(workspaceRoot, { "package.json": ROOT_MANIFEST, ...files });

    return workspaceRoot;
  }

  /** Reads the one project of a workspace, declared by the given manifests. */
  function readWidget(
    manifests: Record<string, string>,
  ): ProjectScope | undefined {
    const files = Object.fromEntries(
      Object.entries(manifests).map(([filename, content]) => [
        `packages/Widget/${filename}`,
        content,
      ]),
    );

    return service.readProjects({
      files: Object.keys(files),
      workspaceRoot: createWorkspace(files),
    })[0];
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectsService, {
      imports: [WorkspaceProjectModule],
    });

    expect(instance).toBeInstanceOf(ProjectsService);
  });

  describe("findProject", () => {
    it.each(["@acme/widgets", "from-nx"])(
      "finds %s, which only a package.json names",
      (name) => {
        const workspaceRoot = createWorkspace({
          "packages/gears/package.json":
            '{"name":"@acme/gears","nx":{"name":"from-nx"}}',
          "packages/gears/project.json": "{}",
          "packages/widgets/package.json": '{"name":"@acme/widgets"}',
        });

        expect(
          service.findProject({ name, tree: new FsTree(workspaceRoot, false) }),
        ).toMatchObject({ name, tags: ["npm:public"] });
      },
    );

    it("finds a project only the tree holds yet", () => {
      const tree = new FsTree(createWorkspace({}), false);

      tree.write("packages/fresh/project.json", '{"name":"fresh"}');

      expect(service.findProject({ name: "fresh", tree })).toStrictEqual({
        name: "fresh",
        root: "packages/fresh",
        tags: [],
      });
    });

    it("leaves refusing an unknown name to Nx", () => {
      const tree = new FsTree(createWorkspace({}), false);

      expect(() => service.findProject({ name: "missing", tree })).toThrow(
        "Cannot find configuration for 'missing'",
      );
    });
  });

  describe("listWorkspaceProjects", () => {
    it("lists every project of the workspace, sorted by name", () => {
      const workspaceRoot = createWorkspace({
        ".gitignore": ".conformetry\n",
        ".nxignore": "# generator templates\ntemplates/**/project.json\n",
        // The emitted plugin, a dependency and a template are no projects.
        ".conformetry/nx-generators/project.json": "{}",
        "applications/storefront/project.json":
          '{"name":"storefront","tags":["framework:react"]}',
        "node_modules/some-package/project.json": "{}",
        "packages/widgets/package.json":
          '{"name":"@acme/widgets","private":true}',
        "templates/widget/{{name}}/project.json": "{}",
      });

      // An unstable order would report drift on every re-emit.
      expect(service.listWorkspaceProjects(workspaceRoot)).toStrictEqual([
        {
          name: "@acme/widgets",
          root: "packages/widgets",
          tags: ["npm:private"],
        },
        {
          name: "storefront",
          root: "applications/storefront",
          tags: ["framework:react"],
        },
      ]);
    });
  });

  describe("readProjects", () => {
    it("reads a project.json holding comments and a trailing comma", () => {
      expect(
        readWidget({
          "project.json":
            '{\n  // The name\n  "name": "widget",\n  "tags": ["kind:docs",],\n}',
        }),
      ).toStrictEqual({
        name: "widget",
        root: "packages/Widget",
        tags: ["kind:docs"],
      });
    });

    it.each([
      [
        "the project.json",
        "from-project",
        {
          "package.json": '{"name":"@acme/widget","nx":{"name":"from-nx"}}',
          "project.json": '{"name":"from-project"}',
        },
      ],
      [
        "the package's nx key",
        "from-nx",
        {
          "package.json": '{"name":"@acme/widget","nx":{"name":"from-nx"}}',
          "project.json": "{}",
        },
      ],
      [
        "the package",
        "@acme/widget",
        { "package.json": '{"name":"@acme/widget"}', "project.json": "{}" },
      ],
      ["the folder", "widget", { "project.json": "{}" }],
    ])("names a project after %s", (_source, name, manifests) => {
      expect(readWidget(manifests)?.name).toBe(name);
    });

    it("adds the tags of both manifests up, as Nx does", () => {
      expect(
        readWidget({
          "package.json":
            '{"keywords":["gears"],"nx":{"tags":["shared","from-package"]}}',
          "project.json": '{"tags":["shared","from-project"]}',
        })?.tags,
      ).toStrictEqual([
        "npm:public",
        "npm:gears",
        "shared",
        "from-package",
        "from-project",
      ]);
    });

    it("reads a folder with both manifests once, and leaves other packages out", () => {
      const files = {
        "fixtures/sample/package.json": '{"name":"sample"}',
        "packages/widget/package.json": "{}",
        "packages/widget/project.json": "{}",
      };

      expect(
        service
          .readProjects({
            files: Object.keys(files),
            workspaceRoot: createWorkspace(files),
          })
          .map((project) => project.root),
      ).toStrictEqual(["packages/widget"]);
    });

    it.each([
      ["no object", '"nope"', []],
      ["a name and tags of other types", '{"name":7,"tags":"nope"}', []],
      ["some tags that are no text", '{"tags":["keep",7,null]}', ["keep"]],
    ])("survives manifests holding %s", (_case, content, tags) => {
      expect(readWidget({ "project.json": content })).toStrictEqual({
        name: "widget",
        root: "packages/Widget",
        tags,
      });
      expect(readWidget({ "package.json": content })?.name).toBe("widget");
    });
  });
});
