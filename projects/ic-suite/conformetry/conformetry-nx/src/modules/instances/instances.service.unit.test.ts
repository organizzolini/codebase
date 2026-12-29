import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { InstanceDiscoveryModule } from "@conformetry/core";
import { ConfigurationModule, ConfigurationService } from "@conformetry/input";
import { beforeAll, describe, expect, it } from "vitest";

import { WorkspaceProjectModule } from "@codebase/processes";
import {
  createTemporaryDirectory,
  useTemporaryDirectory,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScopeModule } from "../scope/scope.module";

import { InstancesService } from "./instances.service";

import type { ProjectScope } from "./instances.types";

const PROJECT: ProjectScope = {
  name: "widgets",
  root: "packages/widgets",
  tags: ["type:package"],
};

/**
 * Writes a workspace with two projects and a config whose globs cover both, so
 * the per-project filter has something to exclude.
 */
async function populateWorkspace(workspaceRoot: string): Promise<void> {
  for (const projectName of ["widgets", "gadgets"]) {
    const modulePath = path.join(
      workspaceRoot,
      "packages",
      projectName,
      "src/modules/differences",
    );

    await mkdir(modulePath, { recursive: true });
    await writeFile(
      path.join(modulePath, "differences.service.ts"),
      "",
      "utf8",
    );
  }

  await writeFile(
    path.join(workspaceRoot, "conformetry.config.json"),
    JSON.stringify({
      generators: [
        {
          instances: [
            // A tagged group's globs are read inside each selected project.
            { patterns: ["src/modules/*"], tags: ["type:package"] },
            { patterns: ["nowhere/*"], tags: ["type:application"] },
          ],
          name: "widget",
          templatePath: "templates/widget",
        },
      ],
    }),
    "utf8",
  );
}

describe(InstancesService, () => {
  const readWorkspaceRoot = useTemporaryDirectory("nx-workspace");
  let load: ConfigurationService["loadConformetryConfiguration"];
  let service: InstancesService;
  let workspaceRoot: string;

  beforeAll(async () => {
    const built = await buildTestingModule(InstancesService, {
      imports: [
        ConfigurationModule,
        InstanceDiscoveryModule,
        ScopeModule,
        WorkspaceProjectModule,
      ],
    });

    service = built.instance;
    load = async (configurationPath) =>
      built.module
        .get(ConfigurationService)
        .loadConformetryConfiguration(configurationPath);
    workspaceRoot = readWorkspaceRoot();
    await populateWorkspace(workspaceRoot);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(InstancesService, {
      imports: [
        ConfigurationModule,
        InstanceDiscoveryModule,
        ScopeModule,
        WorkspaceProjectModule,
      ],
    });

    expect(instance).toBeInstanceOf(InstancesService);
  });

  describe("findProjectInstances", () => {
    it.each([
      ["a tagged", { patterns: ["src/modules/*"], tags: ["type:package"] }],
      ["an untagged", { patterns: ["packages/*/src/modules/*"] }],
    ])(
      "drops what %s group's workspace-relative exclude matches",
      async (kind, group) => {
        const configurationPath = path.join(
          workspaceRoot,
          `excluded-${kind.replace(" ", "-")}.config.json`,
        );

        await writeFile(
          configurationPath,
          JSON.stringify({
            generators: [
              {
                instances: [
                  { ...group, exclude: ["packages/widgets/src/modules/*"] },
                ],
                name: "widget",
                templatePath: "templates/widget",
              },
            ],
          }),
          "utf8",
        );

        expect(
          service.findProjectInstances({
            configuration: await load(configurationPath),
            project: PROJECT,
            workspaceRoot,
          }),
        ).toStrictEqual([]);
      },
    );

    it("keeps only the instances inside the project", async () => {
      const instances = service.findProjectInstances({
        configuration: await load(
          path.join(workspaceRoot, "conformetry.config.json"),
        ),
        project: PROJECT,
        workspaceRoot,
      });

      expect(instances).toHaveLength(1);
      expect(instances[0]?.path).toContain("packages/widgets/src/modules");
      expect(instances[0]?.name).toBe("differences");
    });

    it("resolves an untagged group as a workspace glob", async () => {
      // The form a host with no project graph writes: taken as authored, then
      // kept only where it lands inside the project being validated.
      await writeFile(
        path.join(workspaceRoot, "workspace.config.json"),
        JSON.stringify({
          generators: [
            {
              instances: [{ patterns: ["packages/*/src/modules/*"] }],
              name: "widget",
              templatePath: "templates/widget",
            },
          ],
        }),
        "utf8",
      );

      const instances = service.findProjectInstances({
        configuration: await load(
          path.join(workspaceRoot, "workspace.config.json"),
        ),
        project: PROJECT,
        workspaceRoot,
      });

      expect(instances).toHaveLength(1);
      expect(instances[0]?.name).toBe("differences");
    });

    it("carries an instance group's threshold onto the instances it locates", async () => {
      await writeFile(
        path.join(workspaceRoot, "threshold.config.json"),
        JSON.stringify({
          generators: [
            {
              instances: [
                {
                  patterns: ["src/modules/*"],
                  tags: ["type:package"],
                  threshold: 0.75,
                },
              ],
              name: "widget",
              templatePath: "templates/widget",
            },
          ],
        }),
        "utf8",
      );

      const instances = service.findProjectInstances({
        configuration: await load(
          path.join(workspaceRoot, "threshold.config.json"),
        ),
        project: PROJECT,
        workspaceRoot,
      });

      expect(instances[0]?.threshold).toBe(0.75);
    });

    it("leaves the threshold unset when the group declares none", async () => {
      // Unset rather than defaulted to 1, so a run-level flag still applies.
      const instances = service.findProjectInstances({
        configuration: await load(
          path.join(workspaceRoot, "conformetry.config.json"),
        ),
        project: PROJECT,
        workspaceRoot,
      });

      expect(instances[0]?.threshold).toBeUndefined();
    });

    it("keeps two file instances that share a name but not their files", async () => {
      const root = createTemporaryDirectory("nx-shared");
      const modulePath = path.join(root, "packages/widgets/src/modules/orders");

      await mkdir(modulePath, { recursive: true });
      await writeFile(path.join(modulePath, "orders.service.ts"), "", "utf8");
      await writeFile(path.join(modulePath, "orders.resolver.ts"), "", "utf8");
      await writeFile(
        path.join(root, "conformetry.config.json"),
        JSON.stringify({
          generators: [
            {
              instances: [
                {
                  patterns: ["src/modules/*/*.service.ts"],
                  tags: ["type:package"],
                },
              ],
              name: "service-file",
              templatePath: "templates/service-file",
            },
            {
              instances: [
                {
                  patterns: ["src/modules/*/*.resolver.ts"],
                  tags: ["type:package"],
                },
              ],
              name: "resolver-file",
              templatePath: "templates/resolver-file",
            },
          ],
        }),
        "utf8",
      );

      const instances = service.findProjectInstances({
        configuration: await load(path.join(root, "conformetry.config.json")),
        project: PROJECT,
        workspaceRoot: root,
      });

      expect(instances.map((instance) => instance.fileScope)).toStrictEqual([
        [path.join(modulePath, "orders.service.ts")],
        [path.join(modulePath, "orders.resolver.ts")],
      ]);
    });

    describe("a project holding other projects", () => {
      const configuration = JSON.stringify({
        generators: [
          {
            instances: [
              { patterns: ["**/src/modules/*"] },
              { patterns: ["."], tags: ["type:package"] },
            ],
            name: "widget",
            templatePath: "templates/widget",
          },
        ],
      });

      /** The folders of the instances one project of the workspace holds. */
      async function readOwnInstances(root: string): Promise<string[]> {
        const nestedRoot = createTemporaryDirectory("nx-nested");

        writeFileTree(nestedRoot, {
          "conformetry.config.json": configuration,
          "package.json": '{"name":"acme","workspaces":["packages/*"],"nx":{}}',
          "packages/widgets/package.json": '{"name":"widgets"}',
          "packages/widgets/plugins/extra/project.json": "{}",
          "packages/widgets/plugins/extra/src/modules/deep/deep.ts": "",
          "packages/widgets/src/modules/inner/inner.ts": "",
          "src/modules/outer/outer.ts": "",
        });

        const instances = service.findProjectInstances({
          configuration: await load(
            path.join(nestedRoot, "conformetry.config.json"),
          ),
          project: { ...PROJECT, root },
          workspaceRoot: nestedRoot,
        });

        return instances.map((instance) => {
          return path.relative(
            nestedRoot,
            path.join(instance.path, instance.name),
          );
        });
      }

      it.each([
        [".", ["src/modules/outer", ""]],
        [
          "packages/widgets",
          ["packages/widgets/src/modules/inner", "packages/widgets"],
        ],
        [
          "packages/widgets/plugins/extra",
          [
            "packages/widgets/plugins/extra/src/modules/deep",
            "packages/widgets/plugins/extra",
          ],
        ],
      ])("leaves %s only its own", async (root, folders) => {
        await expect(readOwnInstances(root)).resolves.toStrictEqual(folders);
      });
    });

    it("skips groups whose tags the project does not carry", async () => {
      const instances = service.findProjectInstances({
        configuration: await load(
          path.join(workspaceRoot, "conformetry.config.json"),
        ),
        project: { ...PROJECT, tags: ["type:application"] },
        workspaceRoot,
      });

      expect(instances).toStrictEqual([]);
    });
  });
});
