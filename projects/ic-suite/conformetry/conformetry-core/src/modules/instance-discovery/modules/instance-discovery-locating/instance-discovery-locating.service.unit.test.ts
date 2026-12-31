import path from "node:path";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { useTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { InstanceDiscoveryLocatingService } from "./instance-discovery-locating.service";

import type { Instance } from "../../instance-discovery.types";

/**
 * Builds a workspace holding two module directories, so directory globs and
 * file globs can be exercised against the same tree.
 */
function populateWorkspace(workingDirectory: string): void {
  writeFileTree(
    workingDirectory,
    Object.fromEntries(
      ["differences", "logger"].flatMap((name) => {
        return [".module.ts", ".service.ts", ".service.unit.test.ts"].map(
          (suffix) => [
            `packages/widgets/src/modules/${name}/${name}${suffix}`,
            "",
          ],
        );
      }),
    ),
  );
}

describe(InstanceDiscoveryLocatingService, () => {
  let service: InstanceDiscoveryLocatingService;
  const readWorkspace = useTemporaryDirectory("workspace");
  let workingDirectory: string;

  beforeAll(async () => {
    const built = await buildTestingModule(InstanceDiscoveryLocatingService);

    service = built.instance;
    workingDirectory = readWorkspace();
    populateWorkspace(workingDirectory);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      InstanceDiscoveryLocatingService,
    );

    expect(instance).toBeInstanceOf(InstanceDiscoveryLocatingService);
  });

  describe("findInstances", () => {
    it("drops a directory instance an exclude glob matches", () => {
      const instances = service.findInstances({
        exclude: ["packages/widgets/src/modules/logger"],
        patterns: ["packages/*/src/modules/*"],
        workingDirectory,
      });

      expect(instances.map((instance) => instance.name)).toStrictEqual([
        "differences",
      ]);
    });

    it("drops a file instance whose files an exclude glob matches", () => {
      const instances = service.findInstances({
        exclude: ["packages/widgets/src/modules/differences/**"],
        patterns: ["packages/*/src/modules/*/*.service.ts"],
        workingDirectory,
      });

      expect(instances.map((instance) => instance.name)).toStrictEqual([
        "logger",
      ]);
    });

    it.each([".", "./", ""])(
      "takes %j as the working directory itself, which a glob never finds",
      (pattern) => {
        expect(
          service.findInstances({ patterns: [pattern], workingDirectory }),
        ).toStrictEqual([
          {
            name: path.basename(workingDirectory),
            path: path.dirname(workingDirectory),
            substitutions: {},
          },
        ]);
      },
    );

    it("names a directory instance by its basename and leaves the scope open", () => {
      const instances = service.findInstances({
        patterns: ["packages/*/src/modules/*"],
        workingDirectory,
      });

      expect(instances.map((instance) => instance.name)).toStrictEqual([
        "differences",
        "logger",
      ]);
      expect(instances[0]?.fileScope).toBeUndefined();
    });

    it("derives the type an instance's own location answers", () => {
      // The template's `project.json` renders `{{type}}/{{nameKebabCase}}`
      // into its paths, and where the instance sits already says which.
      expect(
        service.findInstances({
          patterns: ["packages/*"],
          workingDirectory,
        })[0]?.substitutions,
      ).toStrictEqual({ type: "packages" });
    });

    it("derives no type for an instance outside the working directory", () => {
      expect(
        service.findInstances({
          patterns: ["../*"],
          workingDirectory: path.join(workingDirectory, "packages"),
        })[0]?.substitutions,
      ).toStrictEqual({});
    });

    it("lets a configured substitution win over the derived one", () => {
      // What a workspace nesting its projects deeper needs.
      expect(
        service.findInstances({
          patterns: ["packages/*"],
          substitutions: { type: "libraries" },
          workingDirectory,
        })[0]?.substitutions,
      ).toStrictEqual({ type: "libraries" });
    });

    it("collapses file matches sharing a name into one scoped instance", () => {
      const instances = service.findInstances({
        patterns: [
          "packages/*/src/modules/*/*.service.ts",
          "packages/*/src/modules/*/*.service.unit.test.ts",
        ],
        workingDirectory,
      });

      expect(instances).toHaveLength(2);
      expect(instances[0]?.name).toBe("differences");
      expect(
        instances[0]?.fileScope?.map((filePath) => path.basename(filePath)),
      ).toStrictEqual([
        "differences.service.ts",
        "differences.service.unit.test.ts",
      ]);
    });

    it("keeps a directory instance separate from a file instance", () => {
      const instances = service.findInstances({
        patterns: [
          "packages/*/src/modules/differences",
          "packages/*/src/modules/differences/*.service.ts",
        ],
        workingDirectory,
      });

      expect(instances).toHaveLength(2);
      expect(
        instances.filter((instance) => instance.fileScope === undefined),
      ).toHaveLength(1);
    });

    it("falls back to the filename extension when a pattern names a file exactly", () => {
      const instances = service.findInstances({
        patterns: ["packages/*/src/modules/*/differences.module.ts"],
        workingDirectory,
      });

      expect(instances[0]?.name).toBe("differences.module");
    });

    it("applies caller substitutions to every instance", () => {
      const instances = service.findInstances({
        patterns: ["packages/*/src/modules/*"],
        substitutions: { type: "packages" },
        workingDirectory,
      });

      expect(
        instances.every((instance) => {
          return instance.substitutions?.["type"] === "packages";
        }),
      ).toBe(true);
    });

    it("applies a group's threshold to every instance it locates", () => {
      const instances = service.findInstances({
        patterns: ["packages/*/src/modules/*"],
        threshold: 0.7,
        workingDirectory,
      });

      expect(instances.length).toBeGreaterThan(0);
      expect(instances.every((instance) => instance.threshold === 0.7)).toBe(
        true,
      );
    });

    it("leaves the threshold unset when the group declares none", () => {
      const instances = service.findInstances({
        patterns: ["packages/*/src/modules/*"],
        workingDirectory,
      });

      expect(instances[0]?.threshold).toBeUndefined();
    });

    it("returns nothing when a pattern matches nothing", () => {
      expect(
        service.findInstances({
          patterns: ["nowhere/*"],
          workingDirectory,
        }),
      ).toStrictEqual([]);
    });
  });

  describe("findGroupInstances", () => {
    const GADGETS_ROOT = "packages/gadgets";
    const WIDGETS_ROOT = "packages/widgets";

    it("keeps only the instances inside the root", () => {
      writeFileTree(workingDirectory, {
        "packages/gadgets/src/modules/orders/orders.service.ts": "",
      });

      const instances = service.findGroupInstances({
        groups: [{ patterns: ["packages/*/src/modules/*"] }],
        rootPath: path.join(workingDirectory, GADGETS_ROOT),
        workingDirectory,
      });

      expect(instances.map((instance) => instance.name)).toStrictEqual([
        "orders",
      ]);
    });

    it("keeps a file out of the folder that shares its name", () => {
      writeFileTree(workingDirectory, {
        "notes/gears.md": "",
        "notes/gears/other.txt": "",
      });

      const [inFolder, inParent] = ["notes/gears", "notes"].map((root) =>
        service.findGroupInstances({
          groups: [{ patterns: ["notes/*.md"] }],
          rootPath: path.join(workingDirectory, root),
          workingDirectory,
        }),
      );

      expect(inFolder).toStrictEqual([]);
      expect(inParent).toHaveLength(1);
    });

    it("drops what a group's workspace-relative exclude matches", () => {
      expect(
        service.findGroupInstances({
          groups: [
            {
              exclude: ["packages/widgets/src/modules/*"],
              patterns: ["packages/*/src/modules/*"],
            },
          ],
          rootPath: path.join(workingDirectory, WIDGETS_ROOT),
          workingDirectory,
        }),
      ).toStrictEqual([]);
    });

    it("carries a group's threshold onto the instances it locates", () => {
      const instances = service.findGroupInstances({
        groups: [{ patterns: ["packages/*/src/modules/*"], threshold: 0.7 }],
        rootPath: path.join(workingDirectory, WIDGETS_ROOT),
        workingDirectory,
      });

      expect(instances.length).toBeGreaterThan(0);
      expect(instances.every((instance) => instance.threshold === 0.7)).toBe(
        true,
      );
    });

    it("skips a group with no patterns", () => {
      expect(
        service.findGroupInstances({
          groups: [{ tags: ["type:package"] }],
          rootPath: path.join(workingDirectory, WIDGETS_ROOT),
          workingDirectory,
        }),
      ).toStrictEqual([]);
    });

    it("keeps two file instances that share a name but not their files", () => {
      const instances = service.findGroupInstances({
        groups: [
          { patterns: ["packages/*/src/modules/*/*.service.ts"] },
          { patterns: ["packages/*/src/modules/*/*.service.unit.test.ts"] },
        ],
        rootPath: path.join(workingDirectory, WIDGETS_ROOT),
        workingDirectory,
      });

      expect(instances).toHaveLength(4);
    });

    it("keeps an instance two groups both locate once, first match winning", () => {
      const instances = service.findGroupInstances({
        groups: [
          { patterns: ["packages/*/src/modules/*"], threshold: 0.5 },
          { patterns: ["packages/*/src/modules/*"], threshold: 0.9 },
        ],
        rootPath: path.join(workingDirectory, WIDGETS_ROOT),
        workingDirectory,
      });

      expect(instances).toHaveLength(2);
      expect(instances.every((instance) => instance.threshold === 0.5)).toBe(
        true,
      );
    });

    describe("with a shared cache", () => {
      const GROUPS = [{ patterns: ["packages/*/src/modules/*"] }];

      it("expands a group once across calls and still scopes each root", () => {
        const cache = new Map<string, Instance[]>();
        const findInstances = vi.spyOn(service, "findInstances");

        const widgets = service.findGroupInstances({
          cache,
          groups: GROUPS,
          rootPath: path.join(workingDirectory, WIDGETS_ROOT),
          workingDirectory,
        });
        const gadgets = service.findGroupInstances({
          cache,
          groups: GROUPS,
          rootPath: path.join(workingDirectory, GADGETS_ROOT),
          workingDirectory,
        });

        expect(findInstances).toHaveBeenCalledTimes(1);
        expect(widgets).toHaveLength(2);
        expect(gadgets).toHaveLength(1);

        findInstances.mockRestore();
      });

      it("expands again for every call without a cache", () => {
        const findInstances = vi.spyOn(service, "findInstances");

        for (const rootPath of [WIDGETS_ROOT, GADGETS_ROOT]) {
          service.findGroupInstances({
            groups: GROUPS,
            rootPath: path.join(workingDirectory, rootPath),
            workingDirectory,
          });
        }

        expect(findInstances).toHaveBeenCalledTimes(2);

        findInstances.mockRestore();
      });
    });
  });
});
